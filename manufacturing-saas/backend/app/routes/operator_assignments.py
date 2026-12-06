
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db
from app.models.operator_assignment import OperatorAssignment
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.user import User
from app.schemas.operator_assignment import OperatorAssignmentCreate


router = APIRouter(
    prefix="/batches",
    tags=["Operator Assignment"],
)


@router.post(
    "/{batch_id}/assign-operator",
    status_code=status.HTTP_201_CREATED,
)
def assign_operator(
    batch_id: int,
    data: OperatorAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    batch = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
            ProductionOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

    operator = db.query(User).filter(
        User.id == data.operator_id,
        User.organization_id == current_user.organization_id,
        User.role == "operator",
        User.is_active.is_(True),
    ).first()

    if not operator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active operator not found",
        )

    assignment = OperatorAssignment(
        production_batch_id=batch.id,
        operator_id=operator.id,
        assigned_at=datetime.utcnow(),
    )

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return {
        "message": "Operator assigned successfully",
        "assignment_id": assignment.id,
        "batch_id": batch.id,
        "operator_id": operator.id,
    }

