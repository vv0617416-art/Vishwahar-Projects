from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import stripe

from app.db.deps import get_db

from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.customer_order import CustomerOrder
from app.models.payment import Payment

from app.schemas.payment import PaymentCreate

from app.core.config import STRIPE_SECRET_KEY

from app.services.email_service import send_email

stripe.api_key = STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payment",
    tags=["Payment"]
)


@router.post("/create-intent")
def create_payment_intent(
    payment: PaymentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["customer"]
    )

    order = db.query(
        CustomerOrder
    ).filter(
        CustomerOrder.id == payment.order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    intent = stripe.PaymentIntent.create(
        amount=int(payment.amount * 100),
        currency="usd"
    )

    return {
        "client_secret":
        intent.client_secret
    }


@router.post("/confirm/{order_id}")
async def confirm_payment(
    order_id: int,
    stripe_payment_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["customer"]
    )

    order = db.query(
        CustomerOrder
    ).filter(
        CustomerOrder.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    payment = Payment(
        order_id=order.id,
        stripe_payment_id=stripe_payment_id,
        amount=order.total_amount,
        status="success"
    )

    db.add(payment)

    order.payment_status = "paid"

    db.commit()
    db.refresh(payment)

    await send_email(
        "customer@gmail.com",
        "Payment Receipt",
        f"""
        Payment Successful

        Order ID: {order.id}

        Amount: {order.total_amount}

        Payment ID: {stripe_payment_id}
        """
    )

    return {
        "message": "Payment successful",
        "payment": payment
    }


@router.get("/all")
def get_payments(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["franchise_owner"]
    )

    return db.query(
        Payment
    ).all()