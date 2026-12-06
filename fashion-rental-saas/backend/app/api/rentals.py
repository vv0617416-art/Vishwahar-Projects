from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date

from app.database.database import get_db
from app.models.product import Product
from app.models.rental_order import RentalOrder
from app.models.subscription import Subscription
from app.schemas.rental import RentalCreate
from app.core.dependencies import get_current_user
from app.services.email_service import send_email

router = APIRouter(
    prefix="/rentals",
    tags=["Rentals"]
)


@router.post("/create")
def create_rental(
    data: RentalCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.user_id == current_user.id,
        Subscription.status == "active"
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=400,
            detail="Active subscription required"
        )

    if subscription.plan == "basic":

        rental_count = db.query(
            RentalOrder
        ).filter(
            RentalOrder.user_id == current_user.id
        ).count()

        if rental_count >= 2:
            raise HTTPException(
                status_code=400,
                detail="Basic plan rental limit reached"
            )

    product = db.query(Product).filter(
        Product.id == data.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if data.rental_start_date > data.rental_end_date:
        raise HTTPException(
            status_code=400,
            detail="Rental end date must be after start date"
        )

    if data.rental_start_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Cannot book past dates"
        )

    existing_rental = db.query(
        RentalOrder
    ).filter(
        RentalOrder.product_id == data.product_id,
        RentalOrder.status != "returned",
        RentalOrder.rental_start_date <= data.rental_end_date,
        RentalOrder.rental_end_date >= data.rental_start_date
    ).first()

    if existing_rental:
        raise HTTPException(
            status_code=400,
            detail="Product already reserved for selected dates"
        )

    if product.quantity_available <= 0:
        raise HTTPException(
            status_code=400,
            detail="Product unavailable"
        )

    days = (
        data.rental_end_date -
        data.rental_start_date
    ).days + 1

    total_amount = days * product.rental_price

    rental = RentalOrder(
        user_id=current_user.id,
        product_id=product.id,
        rental_start_date=data.rental_start_date,
        rental_end_date=data.rental_end_date,
        total_amount=total_amount,
        status="active",
        payment_status="pending"
    )

    product.quantity_available -= 1

    db.add(rental)
    db.commit()
    db.refresh(rental)

    send_email(
        to_email=current_user.email,
        subject="Rental Confirmed",
        body=f"""
Your rental has been confirmed.

Product ID: {product.id}

Start Date: {data.rental_start_date}

End Date: {data.rental_end_date}

Total Amount: ₹{total_amount}
"""
    )

    return rental


@router.get("/my-rentals")
def my_rentals(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    rentals = db.query(
        RentalOrder
    ).filter(
        RentalOrder.user_id == current_user.id
    ).all()

    return rentals


@router.patch("/return/{rental_id}")
def return_rental(
    rental_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    rental = db.query(
        RentalOrder
    ).filter(
        RentalOrder.id == rental_id,
        RentalOrder.user_id == current_user.id
    ).first()

    if not rental:
        raise HTTPException(
            status_code=404,
            detail="Rental not found"
        )

    if rental.status == "returned":
        raise HTTPException(
            status_code=400,
            detail="Rental already returned"
        )

    rental.status = "returned"

    product = db.query(Product).filter(
        Product.id == rental.product_id
    ).first()

    if product:
        product.quantity_available += 1

    db.commit()

    return {
        "message": "Rental returned successfully"
    }