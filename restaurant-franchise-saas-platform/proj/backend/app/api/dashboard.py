from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.deps import get_db

from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.franchise import Franchise
from app.models.branch import Branch
from app.models.employee import Employee
from app.models.customer_order import CustomerOrder

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/owner")
def owner_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["franchise_owner"]
    )

    franchise = db.query(
        Franchise
    ).filter(
        Franchise.owner_id ==
        current_user["user_id"]
    ).first()

    if not franchise:
        return {
            "message": "No franchise found"
        }

    branch_ids = db.query(
        Branch.id
    ).filter(
        Branch.franchise_id ==
        franchise.id
    ).all()

    branch_ids = [b.id for b in branch_ids]

    total_branches = len(branch_ids)

    total_employees = db.query(
        Employee
    ).filter(
        Employee.branch_id.in_(branch_ids)
    ).count()

    total_orders = db.query(
        CustomerOrder
    ).filter(
        CustomerOrder.branch_id.in_(branch_ids)
    ).count()

    total_revenue = db.query(
        func.sum(CustomerOrder.total_amount)
    ).filter(
        CustomerOrder.branch_id.in_(branch_ids),
        CustomerOrder.payment_status == "paid"
    ).scalar()

    return {
        "total_branches": total_branches,
        "total_employees": total_employees,
        "total_orders": total_orders,
        "total_revenue": total_revenue or 0
    }


@router.get("/manager/{branch_id}")
def manager_dashboard(
    branch_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["branch_manager"]
    )

    branch = db.query(
        Branch
    ).filter(
        Branch.id == branch_id
    ).first()

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found"
        )

    employee_count = db.query(
        Employee
    ).filter(
        Employee.branch_id == branch_id
    ).count()

    today_orders = db.query(
        CustomerOrder
    ).filter(
        CustomerOrder.branch_id == branch_id
    ).count()

    revenue = db.query(
        func.sum(CustomerOrder.total_amount)
    ).filter(
        CustomerOrder.branch_id == branch_id,
        CustomerOrder.payment_status == "paid"
    ).scalar()

    return {
        "employee_count": employee_count,
        "today_orders": today_orders,
        "revenue": revenue or 0
    }