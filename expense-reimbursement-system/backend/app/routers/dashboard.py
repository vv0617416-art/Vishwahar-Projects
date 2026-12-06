from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.category import ExpenseCategory
from app.models.expense import Expense
from app.models.user import User


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)





@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Expense)

    if current_user.role == "employee":
        query = query.filter(
            Expense.user_id == current_user.id
        )

    total_expenses = query.count()

    total_amount = query.with_entities(
        func.coalesce(func.sum(Expense.amount), 0)
    ).scalar()

    pending_expenses = query.filter(
        Expense.status.in_(
            [
                "DRAFT",
                "SUBMITTED",
                "REIMBURSEMENT_PENDING",
            ]
        )
    ).count()

    approved_expenses = query.filter(
        Expense.status == "APPROVED"
    ).count()

    rejected_expenses = query.filter(
        Expense.status == "REJECTED"
    ).count()

    paid_expenses = query.filter(
        Expense.status == "PAID"
    ).count()

    return {
        "total_expenses": total_expenses,
        "total_amount": Decimal(total_amount),
        "pending_expenses": pending_expenses,
        "approved_expenses": approved_expenses,
        "rejected_expenses": rejected_expenses,
        "paid_expenses": paid_expenses,
    }




@router.get("/reports")
def get_expense_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role not in ["manager", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Manager or Admin access required",
        )

    
    total_expenses = db.query(
        func.count(Expense.id)
    ).scalar()

    
    total_amount = db.query(
        func.coalesce(func.sum(Expense.amount), 0)
    ).scalar()

    
    status_report = (
        db.query(
            Expense.status,
            func.count(Expense.id).label("count"),
            func.coalesce(
                func.sum(Expense.amount), 0
            ).label("amount"),
        )
        .group_by(Expense.status)
        .all()
    )

    status_data = []

    for row in status_report:
        status_data.append(
            {
                "status": row.status,
                "count": row.count,
                "amount": Decimal(row.amount),
            }
        )

    
    category_report = (
        db.query(
            ExpenseCategory.name,
            func.count(Expense.id).label("count"),
            func.coalesce(
                func.sum(Expense.amount), 0
            ).label("amount"),
        )
        .join(
            Expense,
            Expense.category_id == ExpenseCategory.id,
        )
        .group_by(ExpenseCategory.id, ExpenseCategory.name)
        .all()
    )

    category_data = []

    for row in category_report:
        category_data.append(
            {
                "category": row.name,
                "count": row.count,
                "amount": Decimal(row.amount),
            }
        )

    return {
        "total_expenses": total_expenses,
        "total_amount": Decimal(total_amount),
        "status_report": status_data,
        "category_report": category_data,
    }