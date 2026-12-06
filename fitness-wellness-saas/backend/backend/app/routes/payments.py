from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

import stripe

from app.db.database import get_db

from app.models.payment import Payment
from app.models.member import Member
from app.models.membership import Membership
from app.models.user import User

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentCreateResponse
)

from app.core.dependencies import get_current_user
from app.core.config import (
    STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET
)

from app.core.email import send_email


stripe.api_key = STRIPE_SECRET_KEY


router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)




@router.post(
    "/create",
    response_model=PaymentCreateResponse
)
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "member":
        raise HTTPException(
            status_code=403,
            detail="Only members can make payments"
        )

    member = db.query(Member).filter(
        Member.user_id == current_user.id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member profile not found"
        )

    if member.id != data.member_id:
        raise HTTPException(
            status_code=403,
            detail="You can only pay for your own membership"
        )

    try:

        payment_intent = stripe.PaymentIntent.create(
            amount=int(data.amount * 100),
            currency="inr",
            automatic_payment_methods={
                "enabled": True,
                "allow_redirects": "never"
            }
        )

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    payment = Payment(
        member_id=member.id,
        membership_id=data.membership_id,
        stripe_payment_id=payment_intent.id,
        amount=data.amount,
        status="Pending"
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return PaymentCreateResponse(
        id=payment.id,
        member_id=payment.member_id,
        membership_id=payment.membership_id,
        stripe_payment_id=payment.stripe_payment_id,
        amount=payment.amount,
        status=payment.status,
        client_secret=payment_intent.client_secret
    )




@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    payload = await request.body()

    signature = request.headers.get(
        "stripe-signature"
    )

    if not signature:
        raise HTTPException(
            status_code=400,
            detail="Missing Stripe signature"
        )

    try:

        event = stripe.Webhook.construct_event(
            payload,
            signature,
            STRIPE_WEBHOOK_SECRET
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid webhook signature"
        )

   

    if event["type"] == "payment_intent.succeeded":

        payment_intent = event["data"]["object"]

        payment = db.query(Payment).filter(
            Payment.stripe_payment_id ==
            payment_intent["id"]
        ).first()

        if payment:

            payment.status = "Paid"

            membership = None

            # Activate membership
            if payment.membership_id:

                membership = db.query(Membership).filter(
                    Membership.id ==
                    payment.membership_id
                ).first()

                if membership:

                    membership.status = "Active"

            db.commit()

            # Find member
            member = db.query(Member).filter(
                Member.id == payment.member_id
            ).first()

            if member:

                member_user = db.query(User).filter(
                    User.id == member.user_id
                ).first()

                if member_user:

                    # Payment Confirmation Email
                    await send_email(
                        email=member_user.email,
                        subject="Payment Confirmation",
                        body=(
                            f"Hello {member_user.full_name},\n\n"
                            f"Your payment of ₹{payment.amount} "
                            f"has been successfully completed.\n\n"
                            f"Payment ID: {payment.id}\n"
                            f"Status: Paid\n\n"
                            f"Thank you."
                        )
                    )

                    # Membership Purchase Confirmation
                    if membership:

                        await send_email(
                            email=member_user.email,
                            subject="Membership Purchase Confirmation",
                            body=(
                                f"Hello {member_user.full_name},\n\n"
                                f"Your membership has been successfully "
                                f"activated.\n\n"
                                f"Membership ID: {membership.id}\n"
                                f"Start Date: "
                                f"{membership.start_date}\n"
                                f"Expiry Date: "
                                f"{membership.expiry_date}\n"
                                f"Status: Active\n\n"
                                f"Thank you."
                            )
                        )

    

    elif event["type"] == "payment_intent.payment_failed":

        payment_intent = event["data"]["object"]

        payment = db.query(Payment).filter(
            Payment.stripe_payment_id ==
            payment_intent["id"]
        ).first()

        if payment:

            payment.status = "Failed"

            db.commit()

            # Find member
            member = db.query(Member).filter(
                Member.id == payment.member_id
            ).first()

            if member:

                member_user = db.query(User).filter(
                    User.id == member.user_id
                ).first()

                if member_user:

                    await send_email(
                        email=member_user.email,
                        subject="Payment Failed",
                        body=(
                            f"Hello {member_user.full_name},\n\n"
                            f"Your payment of ₹{payment.amount} "
                            f"could not be completed.\n\n"
                            f"Payment ID: {payment.id}\n"
                            f"Status: Failed\n\n"
                            f"Please try again."
                        )
                    )

    return {
        "message": "Webhook received"
    }




@router.get(
    "/",
    response_model=list[PaymentResponse]
)
def get_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Super Admin → all payments
    if current_user.role == "super_admin":

        return db.query(Payment).all()

    # Member → own payments
    if current_user.role == "member":

        member = db.query(Member).filter(
            Member.user_id == current_user.id
        ).first()

        if not member:
            raise HTTPException(
                status_code=404,
                detail="Member profile not found"
            )

        return db.query(Payment).filter(
            Payment.member_id == member.id
        ).all()

    # Studio Admin / Trainer → own studio payments
    return db.query(Payment).join(
        Member
    ).filter(
        Member.studio_id == current_user.studio_id
    ).all()