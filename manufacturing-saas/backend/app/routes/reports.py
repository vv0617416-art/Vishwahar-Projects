from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.production_order import ProductionOrder
from app.models.production_batch import ProductionBatch
from app.models.product import Product
from app.models.defect import Defect
from app.models.rework_order import ReworkOrder
from app.models.operator_assignment import OperatorAssignment
from app.models.user import User
from app.models.material_consumption import MaterialConsumption
from app.models.quality_inspection import QualityInspection
from app.models.raw_material import RawMaterial
from app.models.machine import Machine
from app.models.machine_assignment import MachineAssignment


router = APIRouter(
    prefix="/reports",
    tags=["Advanced SQL Reports"],
)



REPORT_ROLES = (
    "super_admin",
    "production_manager",
    "quality_manager",
    "inventory_manager",
)


def validate_report_user(current_user: User):
    """
    Super Admin:
        organization_id can be NULL.
        Can see data from ALL organizations.

    Other report users:
        Must belong to an organization.
        Can see only their own organization's data.
    """

    if current_user.role == "super_admin":
        return

    if current_user.organization_id is None:
        from fastapi import HTTPException, status

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to an organization",
        )


def apply_organization_filter(
    query,
    organization_column,
    current_user: User,
):
    """
    Apply organization filter only for non-super-admin users.

    Super Admin -> all organizations
    Other users -> own organization only
    """

    validate_report_user(current_user)

    if current_user.role == "super_admin":
        return query

    return query.filter(
        organization_column == current_user.organization_id
    )




@router.get("/monthly-production")
def monthly_production(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    query = (
        db.query(
            func.year(
                ProductionBatch.completed_at
            ).label("year"),
            func.month(
                ProductionBatch.completed_at
            ).label("month"),
            func.sum(
                ProductionBatch.produced_quantity
            ).label("total_produced"),
            func.sum(
                ProductionBatch.rejected_quantity
            ).label("total_rejected"),
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.completed_at.isnot(None)
        )
    )

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            func.year(ProductionBatch.completed_at),
            func.month(ProductionBatch.completed_at),
        )
        .order_by(
            func.year(ProductionBatch.completed_at),
            func.month(ProductionBatch.completed_at),
        )
        .all()
    )

    return [
        {
            "year": row.year,
            "month": row.month,
            "total_produced": row.total_produced or 0,
            "total_rejected": row.total_rejected or 0,
        }
        for row in results
    ]





@router.get("/top-products")
def top_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    query = (
        db.query(
            Product.id.label("product_id"),
            Product.name.label("product_name"),
            func.sum(
                ProductionBatch.produced_quantity
            ).label("total_produced"),
        )
        .join(
            ProductionOrder,
            ProductionOrder.product_id == Product.id,
        )
        .join(
            ProductionBatch,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    query = apply_organization_filter(
        query,
        Product.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            Product.id,
            Product.name,
        )
        .order_by(
            func.sum(
                ProductionBatch.produced_quantity
            ).desc()
        )
        .limit(5)
        .all()
    )

    return [
        {
            "product_id": row.product_id,
            "product_name": row.product_name,
            "total_produced": row.total_produced or 0,
        }
        for row in results
    ]





@router.get("/product-defect-rates")
def product_defect_rates(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    produced = func.sum(
        ProductionBatch.produced_quantity
    )

    rejected = func.sum(
        ProductionBatch.rejected_quantity
    )

    query = (
        db.query(
            Product.id.label("product_id"),
            Product.name.label("product_name"),
            produced.label("total_produced"),
            rejected.label("total_rejected"),
        )
        .join(
            ProductionOrder,
            ProductionOrder.product_id == Product.id,
        )
        .join(
            ProductionBatch,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    query = apply_organization_filter(
        query,
        Product.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            Product.id,
            Product.name,
        )
        .all()
    )

    report = []

    for row in results:
        total = row.total_produced or 0
        reject_count = row.total_rejected or 0

        report.append(
            {
                "product_id": row.product_id,
                "product_name": row.product_name,
                "total_produced": total,
                "total_rejected": reject_count,
                "defect_rate": (
                    round(
                        (reject_count / total) * 100,
                        2,
                    )
                    if total > 0
                    else 0
                ),
            }
        )

    return report





@router.get("/delayed-orders")
def delayed_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    today = date.today()

    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.planned_end_date < today,
            ProductionOrder.status != "APPROVED",
        )
    )

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .order_by(
            ProductionOrder.planned_end_date
        )
        .all()
    )

    return [
        {
            "order_id": order.id,
            "order_number": order.order_number,
            "status": order.status,
            "planned_end_date": order.planned_end_date,
            "days_delayed": (
                today - order.planned_end_date
            ).days,
        }
        for order in results
    ]




@router.get("/rework-percentage")
def rework_percentage(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    total_query = (
        db.query(
            func.count(ProductionBatch.id)
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    total_query = apply_organization_filter(
        total_query,
        ProductionOrder.organization_id,
        current_user,
    )

    total_batches = (
        total_query.scalar()
        or 0
    )

    rework_query = (
        db.query(
            func.count(
                func.distinct(
                    ReworkOrder.production_batch_id
                )
            )
        )
        .join(
            ProductionBatch,
            ReworkOrder.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    rework_query = apply_organization_filter(
        rework_query,
        ProductionOrder.organization_id,
        current_user,
    )

    rework_batches = (
        rework_query.scalar()
        or 0
    )

    return {
        "total_batches": total_batches,
        "batches_with_rework": rework_batches,
        "rework_percentage": (
            round(
                (rework_batches / total_batches) * 100,
                2,
            )
            if total_batches > 0
            else 0
        ),
    }





@router.get("/operator-assignments")
def operator_assignments(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    query = (
        db.query(
            User.id.label("operator_id"),
            User.name.label("operator_name"),
            func.count(
                OperatorAssignment.id
            ).label("assigned_batches"),
        )
        .join(
            OperatorAssignment,
            OperatorAssignment.operator_id
            == User.id,
        )
        .join(
            ProductionBatch,
            OperatorAssignment.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            User.id,
            User.name,
        )
        .order_by(
            func.count(
                OperatorAssignment.id
            ).desc()
        )
        .all()
    )

    return [
        {
            "operator_id": row.operator_id,
            "operator_name": row.operator_name,
            "assigned_batches": row.assigned_batches,
        }
        for row in results
    ]





@router.get("/common-defects")
def common_defects(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    possible_fields = [
        "defect_type",
        "defect_name",
        "name",
        "title",
        "description",
    ]

    defect_field = next(
        (
            field
            for field in possible_fields
            if field in Defect.__table__.columns
        ),
        None,
    )

    if defect_field is None:
        return {
            "error": (
                "No defect name/type column found "
                "in Defect model. "
                "Check app/models/defect.py "
                "and update possible_fields."
            )
        }

    defect_column = getattr(
        Defect,
        defect_field,
    )

    query = (
        db.query(
            defect_column.label("defect_type"),
            func.count(
                Defect.id
            ).label("defect_count"),
            func.sum(
                Defect.quantity
            ).label("total_quantity"),
        )
        .join(
            ProductionBatch,
            Defect.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(defect_column)
        .order_by(
            func.count(Defect.id).desc()
        )
        .all()
    )

    return [
        {
            "defect_type": row.defect_type,
            "defect_count": row.defect_count,
            "total_quantity": row.total_quantity or 0,
        }
        for row in results
    ]





@router.get("/monthly-material-consumption")
def monthly_material_consumption(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    query = (
        db.query(
            func.year(
                MaterialConsumption.consumed_at
            ).label("year"),
            func.month(
                MaterialConsumption.consumed_at
            ).label("month"),
            RawMaterial.id.label("material_id"),
            RawMaterial.name.label("material_name"),
            func.sum(
                MaterialConsumption.actual_quantity
            ).label("total_consumed"),
        )
        .join(
            RawMaterial,
            MaterialConsumption.material_id
            == RawMaterial.id,
        )
        .join(
            ProductionBatch,
            MaterialConsumption.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
    )

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            func.year(
                MaterialConsumption.consumed_at
            ),
            func.month(
                MaterialConsumption.consumed_at
            ),
            RawMaterial.id,
            RawMaterial.name,
        )
        .order_by(
            func.year(
                MaterialConsumption.consumed_at
            ),
            func.month(
                MaterialConsumption.consumed_at
            ),
        )
        .all()
    )

    return [
        {
            "year": row.year,
            "month": row.month,
            "material_id": row.material_id,
            "material_name": row.material_name,
            "total_consumed": row.total_consumed or 0,
        }
        for row in results
    ]




@router.get("/quality-pass-fail")
def quality_pass_fail(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    query = (
        db.query(
            QualityInspection.status,
            func.count(
                QualityInspection.id
            ).label("count"),
        )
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

    query = apply_organization_filter(
        query,
        ProductionOrder.organization_id,
        current_user,
    )

    results = (
        query
        .group_by(
            QualityInspection.status
        )
        .all()
    )

    counts = {
        row.status: row.count
        for row in results
    }

    passed = counts.get("PASS", 0)
    failed = counts.get("FAIL", 0)
    total = passed + failed

    return {
        "passed": passed,
        "failed": failed,
        "total": total,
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





@router.get("/unused-machines")
def unused_machines(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    validate_report_user(current_user)

    assigned_query = (
        db.query(
            MachineAssignment.machine_id
        )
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
    )

    assigned_query = apply_organization_filter(
        assigned_query,
        ProductionOrder.organization_id,
        current_user,
    )

    assigned_machine_ids = (
        assigned_query
        .distinct()
        .subquery()
    )

    machine_query = db.query(Machine)

    if current_user.role != "super_admin":
        machine_query = machine_query.filter(
            Machine.organization_id
            == current_user.organization_id
        )

    machines = (
        machine_query
        .filter(
            ~Machine.id.in_(
                assigned_machine_ids
            )
        )
        .all()
    )

    return [
        {
            "machine_id": machine.id,
            "machine_name": machine.machine_name,
            "machine_code": machine.machine_code,
            "status": machine.status,
        }
        for machine in machines
    ]