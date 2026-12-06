from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
import os
import stripe

from app.db.database import SessionLocal
from app.models.payment import Payment
from app.models.milestone import Milestone
from app.models.contract import Contract
from app.models.user import User
from app.schemas.payment import PaymentCreate
from app.core.security import get_current_user
from app.utils.stripe import create_payment
from app.utils.email import send_email


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)


# =========================================================
# DATABASE
# =========================================================

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# =========================================================
# CREATE PAYMENT
# =========================================================

@router.post("/")
def make_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only client can make payment
    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can make payments"
        )


    # Find milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == payment_data.milestone_id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )


    # Find contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )


    # Check project client
    if contract.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project client can pay"
        )


    # Create Stripe PaymentIntent
    try:

        stripe_payment = create_payment(
            milestone.amount
        )

    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


    # Save payment in database
    new_payment = Payment(

        milestone_id=milestone.id,

        payer_id=current_user["user_id"],

        amount=milestone.amount,

        stripe_payment_id=stripe_payment.id,

        status="Pending"
    )


    db.add(new_payment)

    db.commit()

    db.refresh(new_payment)


    return {

        "message": "Payment created",

        "payment_id": new_payment.id,

        "stripe_payment_id": stripe_payment.id,

        "client_secret": stripe_payment.client_secret

    }


# =========================================================
# CONFIRM PAYMENT
# =========================================================
# This endpoint verifies the payment directly with Stripe.
# Stripe CLI / webhook is NOT required for this flow.
# =========================================================

@router.post("/{payment_id}/confirm")
def confirm_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only client can confirm payment
    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can confirm payments"
        )


    # Find payment
    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    # Check payment owner
    if payment.payer_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


    # If already successful
    if payment.status == "Successful":

        return {

            "message": "Payment already confirmed",

            "payment_id": payment.id,

            "milestone_id": payment.milestone_id,

            "payment_status": payment.status,

            "milestone_status": "Funded"

        }


    # =====================================================
    # VERIFY PAYMENT DIRECTLY FROM STRIPE
    # =====================================================

    try:

        payment_intent = stripe.PaymentIntent.retrieve(
            payment.stripe_payment_id
        )

    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


    # Stripe must say succeeded
    if payment_intent.status != "succeeded":

        raise HTTPException(
            status_code=400,
            detail=(
                "Stripe payment is not successful. "
                f"Current status: {payment_intent.status}"
            )
        )


    # =====================================================
    # UPDATE PAYMENT
    # =====================================================

    payment.status = "Successful"


    # Find milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == payment.milestone_id
    ).first()

    if not milestone:

        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )


    # Fund milestone
    milestone.status = "Funded"


    # Get contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()


    # Get client
    client = db.query(User).filter(
        User.id == payment.payer_id
    ).first()


    # Get freelancer
    freelancer = None

    if contract:

        freelancer = db.query(User).filter(
            User.id == contract.freelancer_id
        ).first()


    # Save changes
    db.commit()


    # =====================================================
    # EMAILS
    # =====================================================

    try:

        if freelancer:

            send_email(
                freelancer.email,
                "Milestone Funded",
                f"""Hello {freelancer.full_name},

The milestone for your project has been funded successfully.

Milestone ID: {milestone.id}
Amount: ₹{milestone.amount}

You can now start working on this milestone.

Thank you.
"""
            )


        if client:

            send_email(
                client.email,
                "Payment Confirmation",
                f"""Hello {client.full_name},

Your payment has been completed successfully.

Payment ID: {payment.id}
Milestone ID: {milestone.id}
Amount: ₹{payment.amount}
Status: Successful

Thank you.
"""
            )

    except Exception as e:

        print(
            "Email sending failed:",
            e
        )


    # =====================================================
    # RESPONSE
    # =====================================================

    return {

        "message": "Payment confirmed successfully",

        "payment_id": payment.id,

        "milestone_id": milestone.id,

        "payment_status": payment.status,

        "milestone_status": milestone.status

    }


# =========================================================
# STRIPE WEBHOOK
# =========================================================
# Keep this endpoint for production/webhook usage.
# Current frontend confirmation flow does not depend on it.
# =========================================================

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    payload = await request.body()

    signature = request.headers.get(
        "stripe-signature"
    )

    webhook_secret = os.getenv(
        "STRIPE_WEBHOOK_SECRET"
    )


    try:

        event = stripe.Webhook.construct_event(
            payload,
            signature,
            webhook_secret
        )

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail="Invalid payload"
        )

    except stripe.error.SignatureVerificationError:

        raise HTTPException(
            status_code=400,
            detail="Invalid webhook signature"
        )


    # =====================================================
    # PAYMENT SUCCESS
    # =====================================================

    if event["type"] == "payment_intent.succeeded":

        payment_intent = event["data"]["object"]


        # Find payment
        payment = db.query(Payment).filter(
            Payment.stripe_payment_id ==
            payment_intent["id"]
        ).first()


        if payment:

            payment.status = "Successful"


            # Find milestone
            milestone = db.query(Milestone).filter(
                Milestone.id == payment.milestone_id
            ).first()


            if milestone:

                milestone.status = "Funded"


                # Find contract
                contract = db.query(Contract).filter(
                    Contract.id == milestone.contract_id
                ).first()


                # Find client
                client = db.query(User).filter(
                    User.id == payment.payer_id
                ).first()


                # Find freelancer
                freelancer = None

                if contract:

                    freelancer = db.query(User).filter(
                        User.id == contract.freelancer_id
                    ).first()


                # Freelancer email
                try:

                    if freelancer:

                        send_email(
                            freelancer.email,
                            "Milestone Funded",
                            f"""Hello {freelancer.full_name},

The milestone for your project has been funded successfully.

Milestone ID: {milestone.id}
Amount: ₹{milestone.amount}

You can now start working on this milestone.

Thank you.
"""
                        )


                    # Client email
                    if client:

                        send_email(
                            client.email,
                            "Payment Confirmation",
                            f"""Hello {client.full_name},

Your payment has been completed successfully.

Payment ID: {payment.id}
Milestone ID: {milestone.id}
Amount: ₹{payment.amount}
Status: Successful

Thank you.
"""
                        )

                except Exception as e:

                    print(
                        "Webhook email failed:",
                        e
                    )


            db.commit()


    return {
        "message": "Webhook received"
    }


# =========================================================
# PAYMENT HISTORY
# =========================================================

@router.get("/history")
def payment_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":

        raise HTTPException(
            status_code=403,
            detail="Only clients can view payment history"
        )


    payments = db.query(Payment).filter(
        Payment.payer_id ==
        current_user["user_id"]
    ).all()


    return payments


# =========================================================
# PAYMENT STATUS
# =========================================================

@router.get("/{payment_id}/status")
def payment_status(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()


    if not payment:

        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    # Only payment owner can view
    if payment.payer_id != current_user["user_id"]:

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


    return {

        "payment_id": payment.id,

        "milestone_id": payment.milestone_id,

        "amount": payment.amount,

        "stripe_payment_id": payment.stripe_payment_id,

        "status": payment.status

    }


# =========================================================
# REFUND PAYMENT
# =========================================================

@router.post("/{payment_id}/refund")
def refund_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only client can request refund
    if current_user["role"] != "client":

        raise HTTPException(
            status_code=403,
            detail="Only clients can request refunds"
        )


    # Find payment
    payment = db.query(Payment).filter(
        Payment.id == payment_id
    ).first()


    if not payment:

        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    # Check owner
    if payment.payer_id != current_user["user_id"]:

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


    # Only successful payments can be refunded
    if payment.status != "Successful":

        raise HTTPException(
            status_code=400,
            detail="Only successful payments can be refunded"
        )


    try:

        refund = stripe.Refund.create(
            payment_intent=
            payment.stripe_payment_id
        )


        # Update payment
        payment.status = "Refunded"


        db.commit()


        return {

            "message":
                "Payment refunded successfully",

            "payment_id":
                payment.id,

            "refund_id":
                refund.id,

            "status":
                payment.status

        }


    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )