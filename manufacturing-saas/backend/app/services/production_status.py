
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.production_order import ProductionOrder
from app.models.production_status_history import ProductionStatusHistory
from app.models.user import User


ALLOWED_TRANSITIONS = {
    "DRAFT": {"PLANNED"},
    "PLANNED": {"MATERIAL_CHECK"},
    "MATERIAL_CHECK": {"READY"},
    "READY": {"IN_PROGRESS"},
    "IN_PROGRESS": {"COMPLETED"},
    "COMPLETED": {"QUALITY_CHECK"},
    "QUALITY_CHECK": {"APPROVED", "FAILED"},
    "FAILED": {"REWORK_REQUIRED"},
    "REWORK_REQUIRED": {"IN_PROGRESS"},
}


def transition_order(
    db: Session,
    order: ProductionOrder,
    new_status: str,
    user: User,
    remarks: str | None = None,
) -> ProductionOrder:
    """
    Validate and update a production order status.
    Every successful transition creates a history record.
    """

    current_status = order.status

    allowed_statuses = ALLOWED_TRANSITIONS.get(
        current_status,
        set(),
    )

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid status transition: "
                f"{current_status} -> {new_status}"
            ),
        )

    history = ProductionStatusHistory(
        production_order_id=order.id,
        old_status=current_status,
        new_status=new_status,
        changed_by=user.id,
        remarks=remarks,
        created_at=datetime.now(timezone.utc),
    )

    order.status = new_status

    db.add(order)
    db.add(history)

    # Send pending SQL changes to the database.
    # The caller is responsible for committing the transaction.
    db.flush()

    return order