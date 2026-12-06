from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

from app.db.database import get_db

from app.models.member import Member
from app.models.membership import Membership
from app.models.trainer import Trainer
from app.models.fitness_class import FitnessClass
from app.models.booking import ClassBooking
from app.models.attendance import Attendance
from app.models.payment import Payment
from app.models.user import User

from app.schemas.dashboard import DashboardResponse
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get(
    "/summary",
    response_model=DashboardResponse
)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only studio admin or super admin
    if current_user.role not in [
        "studio_admin",
        "super_admin"
    ]:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=403,
            detail="You are not authorized"
        )

    # Super Admin → all data
    if current_user.role == "super_admin":

        total_members = db.query(Member).count()

        active_memberships = db.query(Membership).filter(
            Membership.status == "Active"
        ).count()

        total_trainers = db.query(Trainer).count()

        total_classes = db.query(FitnessClass).count()

        total_bookings = db.query(ClassBooking).count()

        total_attendance = db.query(Attendance).count()

        monthly_revenue = db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        ).filter(
            Payment.status == "Paid"
        ).scalar()

    # Studio Admin → own studio data
    else:

        studio_id = current_user.studio_id

        total_members = db.query(Member).filter(
            Member.studio_id == studio_id
        ).count()

        active_memberships = db.query(Membership).join(
            Member,
            Membership.member_id == Member.id
        ).filter(
            Member.studio_id == studio_id,
            Membership.status == "Active"
        ).count()

        total_trainers = db.query(Trainer).filter(
            Trainer.studio_id == studio_id
        ).count()

        total_classes = db.query(FitnessClass).filter(
            FitnessClass.studio_id == studio_id
        ).count()

        total_bookings = db.query(ClassBooking).join(
            Member,
            ClassBooking.member_id == Member.id
        ).filter(
            Member.studio_id == studio_id
        ).count()

        total_attendance = db.query(Attendance).join(
            Member,
            Attendance.member_id == Member.id
        ).filter(
            Member.studio_id == studio_id
        ).count()

        monthly_revenue = db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        ).join(
            Member,
            Payment.member_id == Member.id
        ).filter(
            Member.studio_id == studio_id,
            Payment.status == "Paid"
        ).scalar()

    return {
        "total_members": total_members,
        "active_memberships": active_memberships,
        "total_trainers": total_trainers,
        "total_classes": total_classes,
        "total_bookings": total_bookings,
        "total_attendance": total_attendance,
        "monthly_revenue": float(monthly_revenue or 0)
    }