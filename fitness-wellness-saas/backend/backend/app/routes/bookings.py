from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date

from app.db.database import get_db

from app.models.booking import ClassBooking
from app.models.fitness_class import FitnessClass
from app.models.member import Member
from app.models.membership import Membership
from app.models.user import User

from app.schemas.booking import (
    BookingCreate,
    BookingResponse
)

from app.core.dependencies import get_current_user
from app.core.email import send_email


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)




@router.post(
    "/",
    response_model=BookingResponse
)
async def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only members can book classes
    if current_user.role != "member":
        raise HTTPException(
            status_code=403,
            detail="Only members can book classes"
        )

    # Find member
    member = db.query(Member).filter(
        Member.user_id == current_user.id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member profile not found"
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

    # Tenant check
    if fitness_class.studio_id != current_user.studio_id:
        raise HTTPException(
            status_code=403,
            detail="Class belongs to another studio"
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

    # Check membership expiry
    if membership.expiry_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Membership has expired"
        )

    # Check duplicate booking
    existing_booking = db.query(ClassBooking).filter(
        ClassBooking.class_id == data.class_id,
        ClassBooking.member_id == member.id,
        ClassBooking.booking_status == "Booked"
    ).first()

    if existing_booking:
        raise HTTPException(
            status_code=400,
            detail="You already booked this class"
        )

    # Count active bookings
    booking_count = db.query(ClassBooking).filter(
        ClassBooking.class_id == data.class_id,
        ClassBooking.booking_status == "Booked"
    ).count()

    # Check capacity
    if booking_count >= fitness_class.capacity:
        raise HTTPException(
            status_code=400,
            detail="Class capacity is full"
        )

    # Create booking
    booking = ClassBooking(
        class_id=data.class_id,
        member_id=member.id,
        booking_status="Booked"
    )

    db.add(booking)
    db.commit()
    db.refresh(booking)

    # Booking confirmation email
    await send_email(
        email=current_user.email,
        subject="Class Booking Confirmation",
        body=(
            f"Hello {current_user.full_name},\n\n"
            f"Your class booking has been confirmed.\n\n"
            f"Class: {fitness_class.class_name}\n"
            f"Start Time: {fitness_class.start_time}\n"
            f"End Time: {fitness_class.end_time}\n"
            f"Booking ID: {booking.id}\n"
            f"Status: Booked\n\n"
            f"Thank you."
        )
    )

    return booking




@router.get(
    "/",
    response_model=list[BookingResponse]
)
def get_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(ClassBooking).all()

    if current_user.role == "member":

        member = db.query(Member).filter(
            Member.user_id == current_user.id
        ).first()

        if not member:
            raise HTTPException(
                status_code=404,
                detail="Member profile not found"
            )

        return db.query(ClassBooking).filter(
            ClassBooking.member_id == member.id
        ).all()

    bookings = db.query(ClassBooking).join(
        Member
    ).filter(
        Member.studio_id == current_user.studio_id
    ).all()

    return bookings




@router.delete("/{booking_id}")
async def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    booking = db.query(ClassBooking).filter(
        ClassBooking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Member can cancel only own booking
    if current_user.role == "member":

        member = db.query(Member).filter(
            Member.user_id == current_user.id
        ).first()

        if not member or booking.member_id != member.id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    else:

        member = db.query(Member).filter(
            Member.id == booking.member_id
        ).first()

        if current_user.role != "super_admin":

            if member.studio_id != current_user.studio_id:
                raise HTTPException(
                    status_code=403,
                    detail="Access denied"
                )

    # Find class
    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == booking.class_id
    ).first()

    # Cancel booking
    booking.booking_status = "Cancelled"

    db.commit()

    # Cancellation email
    if member:

        member_user = db.query(User).filter(
            User.id == member.user_id
        ).first()

        if member_user:

            await send_email(
                email=member_user.email,
                subject="Class Booking Cancelled",
                body=(
                    f"Hello {member_user.full_name},\n\n"
                    f"Your class booking has been cancelled.\n\n"
                    f"Class: "
                    f"{fitness_class.class_name if fitness_class else 'Class'}\n"
                    f"Booking ID: {booking.id}\n"
                    f"Status: Cancelled\n\n"
                    f"Thank you."
                )
            )

    return {
        "message": "Booking cancelled successfully"
    }