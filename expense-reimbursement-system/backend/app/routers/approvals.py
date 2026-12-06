from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_manager_or_admin
from app.models.approval import Approval
from app.models.expense import Expense
from app.models.user import User
from app.schemas.approval import (
    ApprovalReject,
    ApprovalResponse,
)


router = APIRouter(
    prefix="/approvals",
    tags=["Approvals"],
)




@router.post(
    "/{expense_id}/approve",
    response_model=ApprovalResponse,
)
def approve_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager_or_admin),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    
    if expense.status != "SUBMITTED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only SUBMITTED expenses can be approved",
        )

    
    approval = Approval(
        expense_id=expense.id,
        approved_by=current_user.id,
        status="APPROVED",
        rejection_reason=None,
        approved_at=datetime.utcnow(),
    )

    expense.status = "APPROVED"

    db.add(approval)
    db.commit()
    db.refresh(approval)

    return approval



@router.post(
    "/{expense_id}/reject",
    response_model=ApprovalResponse,
)
def reject_expense(
    expense_id: int,
    approval_data: ApprovalReject,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_manager_or_admin),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    
    if expense.status != "SUBMITTED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only SUBMITTED expenses can be rejected",
        )

    
    if not approval_data.rejection_reason.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejection reason is required",
        )

    
    approval = Approval(
        expense_id=expense.id,
        approved_by=current_user.id,
        status="REJECTED",
        rejection_reason=approval_data.rejection_reason,
        approved_at=datetime.utcnow(),
    )

    expense.status = "REJECTED"

    db.add(approval)
    db.commit()
    db.refresh(approval)

    return approval