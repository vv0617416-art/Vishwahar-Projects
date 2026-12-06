from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
import stripe

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.expense import Expense
from app.models.payment import Payment
from app.models.user import User
from app.schemas.payment import CheckoutSessionResponse
from app.services.stripe import create_checkout_session


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)



@router.post(
    "/create-checkout-session",
    response_model=CheckoutSessionResponse,
)
def create_payment_checkout(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id)
        .first()
    )

    if not expense:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    # Employee can pay only own expense
    if (
        current_user.role == "employee"
        and expense.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to pay this expense",
        )

    # Only approved expenses can be reimbursed
    if expense.status != "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only APPROVED expenses can be reimbursed",
        )

    # Convert rupees to paise
    amount_in_paise = int(expense.amount * 100)

    # Create Stripe Checkout Session
    session = create_checkout_session(
        expense_id=expense.id,
        amount=amount_in_paise,
    )

    # Create payment record
    payment = Payment(
        expense_id=expense.id,
        stripe_session_id=session.id,
        amount=expense.amount,
        status="PENDING",
    )

    db.add(payment)

    # Move expense to reimbursement pending
    expense.status = "REIMBURSEMENT_PENDING"

    db.commit()
    db.refresh(payment)

    return {
        "checkout_url": session.url,
        "session_id": session.id,
    }




@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
):
    # Get raw request body
    payload = await request.body()

    # Get Stripe signature
    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe signature",
        )

    # Verify webhook signature
    try:
        event = stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook payload",
        )

    except stripe.error.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook signature",
        )

  

    if event["type"] == "checkout.session.completed":

        session = event["data"]["object"]

        
        stripe_session_id = session.id

        payment = (
            db.query(Payment)
            .filter(
                Payment.stripe_session_id == stripe_session_id
            )
            .first()
        )

        if payment:

            # Update payment status
            payment.status = "SUCCESS"

            # Find related expense
            expense = (
                db.query(Expense)
                .filter(
                    Expense.id == payment.expense_id
                )
                .first()
            )

            if expense:
                # Mark expense as paid
                expense.status = "PAID"

            db.commit()

    return {
        "status": "success"
    }