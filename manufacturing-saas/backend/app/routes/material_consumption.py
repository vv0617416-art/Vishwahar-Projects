
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db
from app.models.inventory_transaction import InventoryTransaction
from app.models.material_consumption import MaterialConsumption
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.raw_material import RawMaterial
from app.models.bill_of_material import BillOfMaterial
from app.models.user import User
from app.schemas.material_consumption import MaterialConsumptionCreate


router = APIRouter(
    prefix="/batches",
    tags=["Material Consumption"],
)


@router.post(
    "/{batch_id}/consume-material",
    status_code=status.HTTP_201_CREATED,
)
def consume_material(
    batch_id: int,
    data: MaterialConsumptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "inventory_manager",
            "production_manager",
            "operator",
        )
    ),
):
    try:
        batch = (
            db.query(ProductionBatch)
            .join(
                ProductionOrder,
                ProductionBatch.production_order_id
                == ProductionOrder.id,
            )
            .filter(
                ProductionBatch.id == batch_id,
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .with_for_update()
            .first()
        )

        if not batch:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Production batch not found",
            )

        if batch.status != "IN_PROGRESS":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Material can only be consumed while "
                    "production is in progress"
                ),
            )

        if data.actual_quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Consumption quantity must be greater than zero",
            )

        order = (
            db.query(ProductionOrder)
            .filter(
                ProductionOrder.id == batch.production_order_id,
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Production order not found",
            )

        material = (
            db.query(RawMaterial)
            .filter(
                RawMaterial.id == data.material_id,
                RawMaterial.organization_id
                == current_user.organization_id,
                RawMaterial.is_active.is_(True),
            )
            .with_for_update()
            .first()
        )

        if not material:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Raw material not found",
            )

        bom = (
            db.query(BillOfMaterial)
            .filter(
                BillOfMaterial.product_id == order.product_id,
                BillOfMaterial.material_id == material.id,
            )
            .first()
        )

        if not bom:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Material is not part of the product "
                    "bill of materials"
                ),
            )

        previous_consumptions = (
            db.query(MaterialConsumption)
            .filter(
                MaterialConsumption.production_batch_id == batch.id,
                MaterialConsumption.material_id == material.id,
            )
            .all()
        )

        consumed_quantity = sum(
            float(item.actual_quantity)
            for item in previous_consumptions
        )

        planned_quantity = (
            float(bom.required_quantity)
            * batch.planned_quantity
        )

        remaining_quantity = max(
            0.0,
            planned_quantity - consumed_quantity,
        )

        requested_quantity = float(data.actual_quantity)

        if requested_quantity > remaining_quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": (
                        "Consumption quantity exceeds "
                        "planned requirement"
                    ),
                    "planned_quantity": planned_quantity,
                    "already_consumed": consumed_quantity,
                    "remaining_quantity": remaining_quantity,
                },
            )

        available_stock = float(material.current_stock)

        if available_stock < requested_quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": (
                        "Insufficient inventory for "
                        "material consumption"
                    ),
                    "material": material.name,
                    "available_quantity": available_stock,
                    "requested_quantity": requested_quantity,
                },
            )

        material.current_stock = (
            available_stock - requested_quantity
        )

        consumption = MaterialConsumption(
            production_batch_id=batch.id,
            material_id=material.id,
            planned_quantity=planned_quantity,
            actual_quantity=requested_quantity,
            consumed_at=datetime.now(timezone.utc),
        )

        transaction = InventoryTransaction(
            material_id=material.id,
            transaction_type="CONSUMPTION",
            quantity=requested_quantity,
            reference_type="PRODUCTION_BATCH",
            reference_id=batch.id,
            created_by=current_user.id,
        )

        db.add(consumption)
        db.add(transaction)

        db.commit()
        db.refresh(consumption)
        db.refresh(material)

        return {
            "message": "Material consumed successfully",
            "batch_id": batch.id,
            "material_id": material.id,
            "planned_quantity": planned_quantity,
            "consumed_quantity": requested_quantity,
            "remaining_stock": float(material.current_stock),
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to consume material",
        )