from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.quality_inspection import QualityInspection
from app.models.raw_material import RawMaterial
from app.models.inventory_transaction import InventoryTransaction
from app.models.user import User
from app.models.machine import Machine
from app.models.machine_assignment import MachineAssignment


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)




ALLOWED_ROLES = (
    "super_admin",
    "production_manager",
    "quality_manager",
    "inventory_manager",
    "operator",
)




def validate_organization_user(
    current_user: User,
):
    """
    Super Admin does not need an organization.

    All other roles must belong to an organization.
    """

    if current_user.role == "super_admin":
        return

    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to an organization",
        )




@router.get("/production")
def production_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    validate_organization_user(current_user)

    query = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    

    if current_user.role != "super_admin":
        query = query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    batches = query.all()

    total_batches = len(batches)

    planned = sum(
        float(batch.planned_quantity or 0)
        for batch in batches
    )

    produced = sum(
        float(batch.produced_quantity or 0)
        for batch in batches
    )

    rejected = sum(
        float(batch.rejected_quantity or 0)
        for batch in batches
    )

    good_quantity = max(
        0,
        produced - rejected,
    )

    yield_rate = (
        round(
            good_quantity / produced * 100,
            2,
        )
        if produced > 0
        else 0
    )

    defect_rate = (
        round(
            rejected / produced * 100,
            2,
        )
        if produced > 0
        else 0
    )

    return {
        "total_batches": total_batches,
        "planned_quantity": planned,
        "produced_quantity": produced,
        "rejected_quantity": rejected,
        "good_quantity": good_quantity,
        "yield_percentage": yield_rate,
        "defect_rate_percentage": defect_rate,
        "in_progress_batches": sum(
            batch.status == "IN_PROGRESS"
            for batch in batches
        ),
        "completed_batches": sum(
            batch.status == "COMPLETED"
            for batch in batches
        ),
        "approved_batches": sum(
            batch.status == "APPROVED"
            for batch in batches
        ),
    }



@router.get("/quality")
def quality_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    validate_organization_user(current_user)

    query = (
        db.query(QualityInspection)
        .join(
            ProductionBatch,
            QualityInspection.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

   

    if current_user.role != "super_admin":
        query = query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    inspections = query.all()

    total = len(inspections)

    passed = sum(
        item.status == "PASS"
        for item in inspections
    )

    failed = sum(
        item.status in ("FAILED", "FAIL")
        for item in inspections
    )

    return {
        "total_inspections": total,
        "passed_inspections": passed,
        "failed_inspections": failed,
        "pass_percentage": (
            round(
                passed / total * 100,
                2,
            )
            if total
            else 0
        ),
        "fail_percentage": (
            round(
                failed / total * 100,
                2,
            )
            if total
            else 0
        ),
    }




@router.get("/inventory")
def inventory_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    validate_organization_user(current_user)

   

    materials_query = (
        db.query(RawMaterial)
        .filter(
            RawMaterial.is_active.is_(True),
        )
    )

    if current_user.role != "super_admin":
        materials_query = materials_query.filter(
            RawMaterial.organization_id
            == current_user.organization_id
        )

    materials = materials_query.all()



    low_stock = [
        material
        for material in materials
        if float(material.current_stock or 0)
        <= float(material.minimum_stock or 0)
    ]

    

    transaction_query = (
        db.query(
            func.count(
                InventoryTransaction.id
            )
        )
        .join(
            RawMaterial,
            InventoryTransaction.material_id
            == RawMaterial.id,
        )
    )

    if current_user.role != "super_admin":
        transaction_query = transaction_query.filter(
            RawMaterial.organization_id
            == current_user.organization_id
        )

    transaction_count = (
        transaction_query.scalar()
        or 0
    )

    return {
        "total_materials": len(materials),

        "low_stock_material_count": len(
            low_stock
        ),

        "total_inventory_transactions": (
            transaction_count
        ),

        "low_stock_materials": [
            {
                "material_id": material.id,
                "name": material.name,
                "material_code": material.material_code,
                "current_stock": float(
                    material.current_stock or 0
                ),
                "minimum_stock": float(
                    material.minimum_stock or 0
                ),
                "unit": material.unit,
            }
            for material in low_stock
        ],
    }




@router.get("/machine-utilization")
def machine_utilization_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    validate_organization_user(current_user)


    machines_query = db.query(Machine)

    if current_user.role != "super_admin":
        machines_query = machines_query.filter(
            Machine.organization_id
            == current_user.organization_id
        )

    machines = machines_query.all()

    now = datetime.now(timezone.utc)

    results = []

   

    for machine in machines:

        assignment_query = (
            db.query(MachineAssignment)
            .join(
                ProductionBatch,
                MachineAssignment.production_batch_id
                == ProductionBatch.id,
            )
            .join(
                ProductionOrder,
                ProductionBatch.production_order_id
                == ProductionOrder.id,
            )
            .filter(
                MachineAssignment.machine_id
                == machine.id,
            )
        )

        if current_user.role != "super_admin":
            assignment_query = assignment_query.filter(
                ProductionOrder.organization_id
                == current_user.organization_id
            )

        assignments = assignment_query.all()

        total_minutes = 0

        for assignment in assignments:

            start = assignment.started_at
            end = assignment.ended_at or now

            if start:

                

                if start.tzinfo is None:
                    start = start.replace(
                        tzinfo=timezone.utc
                    )

                if end.tzinfo is None:
                    end = end.replace(
                        tzinfo=timezone.utc
                    )

                total_minutes += max(
                    0,
                    int(
                        (
                            end - start
                        ).total_seconds()
                        / 60
                    ),
                )

        results.append(
            {
                "machine_id": machine.id,
                "machine_name": machine.machine_name,
                "machine_code": machine.machine_code,
                "status": machine.status,
                "assigned_minutes": total_minutes,
            }
        )

    return {
        "machines": results,
        "total_machines": len(machines),
    }