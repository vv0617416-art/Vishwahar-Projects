from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.attendance import Attendance
from app.models.booking import ClassBooking
from app.models.fitness_class import FitnessClass
from app.models.member import Member
from app.models.user import User
from app.models.trainer import Trainer
from app.models.membership import Membership

from app.schemas.attendance import (
    AttendanceCreate,
    AttendanceResponse
)
from app.schemas.member import QRCheckIn

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/attendance",
    tags=["Attendance"]
)



@router.post(
    "/",
    response_model=AttendanceResponse
)
def mark_attendance(
    data: AttendanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in [
        "trainer",
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to mark attendance"
        )

    member = db.query(Member).filter(
        Member.id == data.member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == data.class_id
    ).first()

    if not fitness_class:
        raise HTTPException(
            status_code=404,
            detail="Class not found"
        )

    if current_user.role != "super_admin":

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Member belongs to another studio"
            )

        if fitness_class.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Class belongs to another studio"
            )

    if current_user.role == "trainer":

        trainer = db.query(Trainer).filter(
            Trainer.user_id == current_user.id
        ).first()

        if not trainer:
            raise HTTPException(
                status_code=404,
                detail="Trainer profile not found"
            )

        if fitness_class.trainer_id != trainer.id:
            raise HTTPException(
                status_code=403,
                detail="This class is not assigned to you"
            )

    booking = db.query(ClassBooking).filter(
        ClassBooking.class_id == data.class_id,
        ClassBooking.member_id == data.member_id,
        ClassBooking.booking_status == "Booked"
    ).first()

    if not booking:
        raise HTTPException(
            status_code=400,
            detail="Member has no active booking for this class"
        )

    existing_attendance = db.query(Attendance).filter(
        Attendance.class_id == data.class_id,
        Attendance.member_id == data.member_id
    ).first()

    if existing_attendance:
        raise HTTPException(
            status_code=400,
            detail="Attendance already marked"
        )

    attendance = Attendance(
        member_id=data.member_id,
        class_id=data.class_id,
        check_in_method=data.check_in_method
    )

    booking.booking_status = "Attended"

    db.add(attendance)
    db.commit()
    db.refresh(attendance)

    return attendance




@router.post(
    "/qr-checkin",
    response_model=AttendanceResponse
)
def qr_checkin(
    data: QRCheckIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only trainer or studio admin can scan QR
    if current_user.role not in [
        "trainer",
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to scan QR"
        )

    # Validate QR format
    if not data.qr_code.startswith("member:"):
        raise HTTPException(
            status_code=400,
            detail="Invalid QR code"
        )

    try:
        member_id = int(
            data.qr_code.split(":")[1]
        )

    except (ValueError, IndexError):
        raise HTTPException(
            status_code=400,
            detail="Invalid QR code"
        )

    # Find member
    member = db.query(Member).filter(
        Member.id == member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    # Tenant check
    if current_user.role != "super_admin":

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Member belongs to another studio"
            )

    # Check active membership
    membership = db.query(Membership).filter(
        Membership.member_id == member.id,
        Membership.status == "Active"
    ).first()

    if not membership:
        raise HTTPException(
            status_code=400,
            detail="Active membership required"
        )

    # Find class
    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == data.class_id
    ).first()

    if not fitness_class:
        raise HTTPException(
            status_code=404,
            detail="Class not found"
        )

    # Check class belongs to same studio
    if current_user.role != "super_admin":

        if fitness_class.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Class belongs to another studio"
            )

    # Trainer can scan only assigned class
    if current_user.role == "trainer":

        trainer = db.query(Trainer).filter(
            Trainer.user_id == current_user.id
        ).first()

        if not trainer:
            raise HTTPException(
                status_code=404,
                detail="Trainer profile not found"
            )

        if fitness_class.trainer_id != trainer.id:
            raise HTTPException(
                status_code=403,
                detail="This class is not assigned to you"
            )

    # Check booking
    booking = db.query(ClassBooking).filter(
        ClassBooking.class_id == data.class_id,
        ClassBooking.member_id == member.id,
        ClassBooking.booking_status == "Booked"
    ).first()

    if not booking:
        raise HTTPException(
            status_code=400,
            detail="Member has no active booking for this class"
        )

    # Check duplicate attendance
    existing_attendance = db.query(Attendance).filter(
        Attendance.class_id == data.class_id,
        Attendance.member_id == member.id
    ).first()

    if existing_attendance:
        raise HTTPException(
            status_code=400,
            detail="Attendance already marked"
        )

    # Create attendance
    attendance = Attendance(
        member_id=member.id,
        class_id=data.class_id,
        check_in_method="QR"
    )

    # Update booking status
    booking.booking_status = "Attended"

    db.add(attendance)
    db.commit()
    db.refresh(attendance)

    return attendance




@router.get(
    "/",
    response_model=list[AttendanceResponse]
)
def get_attendance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Super Admin
    if current_user.role == "super_admin":

        return db.query(Attendance).all()

    # Member
    if current_user.role == "member":

        member = db.query(Member).filter(
            Member.user_id == current_user.id
        ).first()

        if not member:
            raise HTTPException(
                status_code=404,
                detail="Member profile not found"
            )

        return db.query(Attendance).filter(
            Attendance.member_id == member.id
        ).all()

    # Studio Admin / Trainer
    return db.query(Attendance).join(
        Member
    ).filter(
        Member.studio_id == current_user.studio_id
    ).all()