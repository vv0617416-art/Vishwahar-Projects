from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.user import User
from app.models.project import Project
from app.models.contract import Contract
from app.models.payment import Payment
from app.core.security import get_current_user, check_role

router = APIRouter(prefix="/client", tags=["Client"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/dashboard")
def client_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("client", current_user)

    client_id = current_user["user_id"]

    total_projects = db.query(Project).filter(
        Project.client_id == client_id
    ).count()

    active_projects = db.query(Project).filter(
        Project.client_id == client_id,
        Project.status == "In Progress"
    ).count()

    completed_projects = db.query(Project).filter(
        Project.client_id == client_id,
        Project.status == "Completed"
    ).count()

    total_contracts = db.query(Contract).filter(
        Contract.client_id == client_id
    ).count()

    payments = db.query(Payment).filter(
        Payment.payer_id == client_id,
        Payment.status == "Successful"
    ).all()

    total_spending = sum(payment.amount for payment in payments)

    user = db.query(User).filter(User.id == client_id).first()

    return {
        "client": {
            "id": user.id,
            "name": user.full_name,
            "email": user.email
        },
        "total_projects": total_projects,
        "active_projects": active_projects,
        "completed_projects": completed_projects,
        "total_contracts": total_contracts,
        "total_spending": total_spending
    }