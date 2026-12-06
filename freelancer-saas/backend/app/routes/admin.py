from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.user import User
from app.models.project import Project
from app.models.contract import Contract
from app.models.payment import Payment
from app.core.security import get_current_user, check_role


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# View all users
@router.get("/users")
def get_all_users(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    users = db.query(User).all()

    return users


# Suspend user
@router.put("/users/{user_id}/suspend")
def suspend_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.is_active = False

    db.commit()

    return {
        "message": "User suspended successfully"
    }


# Activate user
@router.put("/users/{user_id}/activate")
def activate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.is_active = True

    db.commit()

    return {
        "message": "User activated successfully"
    }


# View all projects
@router.get("/projects")
def get_all_projects(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    projects = db.query(Project).all()

    return projects


# View all contracts
@router.get("/contracts")
def get_all_contracts(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    contracts = db.query(Contract).all()

    return contracts


# View all transactions
@router.get("/transactions")
def get_all_transactions(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    payments = db.query(Payment).all()

    return payments

# Admin analytics
@router.get("/analytics")
def get_admin_analytics(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("admin", current_user)

    total_users = db.query(User).count()

    total_clients = db.query(User).filter(
        User.role == "client"
    ).count()

    total_freelancers = db.query(User).filter(
        User.role == "freelancer"
    ).count()

    active_projects = db.query(Project).filter(
        Project.status == "In Progress"
    ).count()

    completed_projects = db.query(Project).filter(
        Project.status == "Completed"
    ).count()

    active_contracts = db.query(Contract).filter(
        Contract.status == "Active"
    ).count()

    platform_revenue = db.query(Payment).filter(
        Payment.status == "Successful"
    ).with_entities(
        Payment.amount
    ).all()

    total_revenue = sum(
        payment.amount for payment in platform_revenue
    )

    return {
        "total_users": total_users,
        "total_clients": total_clients,
        "total_freelancers": total_freelancers,
        "active_projects": active_projects,
        "completed_projects": completed_projects,
        "active_contracts": active_contracts,
        "platform_revenue": total_revenue
    }