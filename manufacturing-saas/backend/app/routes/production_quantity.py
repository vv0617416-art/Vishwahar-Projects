
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.user import User
from app.schemas.production_quantity import ProductionQuantityUpdate


router = APIRouter(
    prefix="/batches",
    tags=["Production Quantity"],
)


@router.put("/{batch_id}/quantity")
def update_production_quantity(
    batch_id: int,
    data: ProductionQuantityUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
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
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found",
        )

    if batch.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=400,
            detail=(
                "Production quantity can only be updated "
                "while production is in progress"
            ),
        )

    if data.produced_quantity < 0:
        raise HTTPException(
            status_code=400,
            detail="Produced quantity cannot be negative",
        )

    if data.rejected_quantity < 0:
        raise HTTPException(
            status_code=400,
            detail="Rejected quantity cannot be negative",
        )

    if data.produced_quantity > batch.planned_quantity:
        raise HTTPException(
            status_code=400,
            detail="Produced quantity cannot exceed planned quantity",
        )

    if data.rejected_quantity > data.produced_quantity:
        raise HTTPException(
            status_code=400,
            detail="Rejected quantity cannot exceed produced quantity",
        )

    try:
        batch.produced_quantity = data.produced_quantity
        batch.rejected_quantity = data.rejected_quantity

        db.commit()
        db.refresh(batch)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update production quantity",
        )

    return {
        "message": "Production quantity updated successfully",
        "batch_id": batch.id,
        "planned_quantity": batch.planned_quantity,
        "produced_quantity": batch.produced_quantity,
        "rejected_quantity": batch.rejected_quantity,
    }