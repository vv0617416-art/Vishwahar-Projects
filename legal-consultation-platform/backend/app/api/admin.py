from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.dependencies import get_db
from app.core.auth import get_current_user

from app.models.user import User
from app.models.case import Case
from app.models.invoice import Invoice

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    total_clients = db.query(User).filter(
        User.role == "client"
    ).count()

    total_lawyers = db.query(User).filter(
        User.role == "lawyer"
    ).count()

    active_cases = db.query(Case).filter(
        Case.status != "closed"
    ).count()

    total_revenue = db.query(
        func.sum(Invoice.amount)
    ).filter(
        Invoice.status == "paid"
    ).scalar()

    return {
        "total_clients": total_clients,
        "total_lawyers": total_lawyers,
        "active_cases": active_cases,
        "total_revenue": total_revenue or 0
    }


@router.get("/users")
def all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(User).all()


@router.get("/cases")
def all_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(Case).all()


@router.get("/payments")
def all_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(
        Invoice
    ).all()