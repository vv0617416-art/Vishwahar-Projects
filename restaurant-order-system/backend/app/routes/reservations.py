from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_admin
from app.models.reservation import RestaurantTable, Reservation
from app.models.user import User
from app.schemas.reservation import (
    ReservationCreate,
    ReservationResponse,
    RestaurantTableCreate,
    RestaurantTableResponse,
)
from app.services.email_service import send_email


router = APIRouter(
    prefix="/reservations",
    tags=["Reservations"],
)




@router.post(
    "/tables",
    response_model=RestaurantTableResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_table(
    table_data: RestaurantTableCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    existing_table = (
        db.query(RestaurantTable)
        .filter(
            RestaurantTable.table_number == table_data.table_number
        )
        .first()
    )

    if existing_table:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Table number already exists",
        )

    table = RestaurantTable(
        table_number=table_data.table_number,
        capacity=table_data.capacity,
        is_available=True,
    )

    db.add(table)
    db.commit()
    db.refresh(table)

    return table


@router.get(
    "/tables",
    response_model=list[RestaurantTableResponse],
)
def get_tables(
    db: Session = Depends(get_db),
):
    tables = (
        db.query(RestaurantTable)
        .order_by(RestaurantTable.table_number)
        .all()
    )

    return tables



@router.post(
    "",
    response_model=ReservationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_reservation(
    reservation_data: ReservationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check reservation date/time
    reservation_date = reservation_data.reservation_date

    if reservation_date <= datetime.now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reservation date and time must be in the future",
        )

    # Check table
    table = (
        db.query(RestaurantTable)
        .filter(
            RestaurantTable.id == reservation_data.table_id
        )
        .first()
    )

    if not table:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant table not found",
        )

    # Check table availability
    if not table.is_available:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Restaurant table is unavailable",
        )

    # Check guest capacity
    if reservation_data.number_of_guests > table.capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Table capacity is {table.capacity}. "
                f"Maximum {table.capacity} guests allowed"
            ),
        )

    # Check duplicate reservation
    duplicate_reservation = (
        db.query(Reservation)
        .filter(
            Reservation.user_id == current_user.id,
            Reservation.table_id == reservation_data.table_id,
            Reservation.reservation_date == reservation_date,
            Reservation.status == "CONFIRMED",
        )
        .first()
    )

    if duplicate_reservation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a reservation for this table at this time",
        )

    # Check overlapping reservation
    overlapping_reservation = (
        db.query(Reservation)
        .filter(
            Reservation.table_id == reservation_data.table_id,
            Reservation.reservation_date == reservation_date,
            Reservation.status == "CONFIRMED",
        )
        .first()
    )

    if overlapping_reservation:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Table is already reserved for this time",
        )

    # Create reservation
    reservation = Reservation(
        user_id=current_user.id,
        table_id=reservation_data.table_id,
        reservation_date=reservation_date,
        number_of_guests=reservation_data.number_of_guests,
        status="CONFIRMED",
    )

    db.add(reservation)
    db.commit()
    db.refresh(reservation)

    # Send reservation confirmation email
    send_email(
        to_email=current_user.email,
        subject=f"Reservation #{reservation.id} Confirmation",
        body=(
            f"Hello {current_user.name},\n\n"
            f"Your table reservation #{reservation.id} "
            "has been confirmed successfully.\n\n"
            f"Table ID: {reservation.table_id}\n"
            f"Reservation Date & Time: "
            f"{reservation.reservation_date}\n"
            f"Number of Guests: "
            f"{reservation.number_of_guests}\n"
            f"Status: {reservation.status}\n\n"
            "Thank you for choosing our restaurant."
        ),
    )

    return reservation




@router.get(
    "/admin/all",
    response_model=list[ReservationResponse],
)
def get_all_reservations(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    reservations = (
        db.query(Reservation)
        .order_by(
            Reservation.reservation_date.asc()
        )
        .all()
    )

    return reservations




@router.get(
    "",
    response_model=list[ReservationResponse],
)
def get_my_reservations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reservations = (
        db.query(Reservation)
        .filter(
            Reservation.user_id == current_user.id
        )
        .order_by(
            Reservation.reservation_date.asc()
        )
        .all()
    )

    return reservations




@router.get(
    "/{reservation_id}",
    response_model=ReservationResponse,
)
def get_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reservation = (
        db.query(Reservation)
        .filter(
            Reservation.id == reservation_id
        )
        .first()
    )

    if not reservation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reservation not found",
        )

    if (
        current_user.role != "ADMIN"
        and reservation.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access your own reservations",
        )

    return reservation




@router.post(
    "/{reservation_id}/cancel",
    response_model=ReservationResponse,
)
def cancel_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reservation = (
        db.query(Reservation)
        .filter(
            Reservation.id == reservation_id
        )
        .first()
    )

    if not reservation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Reservation not found",
        )

    if (
        current_user.role != "ADMIN"
        and reservation.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only cancel your own reservations",
        )

    if reservation.status == "CANCELLED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reservation is already cancelled",
        )

    reservation.status = "CANCELLED"

    db.commit()
    db.refresh(reservation)

    return reservation