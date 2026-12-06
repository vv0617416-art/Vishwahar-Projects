from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from app.db.database import get_db
from app.models.subscription import Subscription
from app.models.user import User
from app.core.config import settings
import stripe

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter(prefix="/webhook", tags=["Webhook"])


@router.post("/stripe")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid webhook signature")

    event_type = event["type"]
    data = event["data"]["object"]

    # ── Subscription created / updated ────────────────────
    if event_type in ("customer.subscription.created", "customer.subscription.updated"):
        customer_id = data["customer"]
        stripe_sub_id = data["id"]
        status = data["status"]                           # active | past_due | canceled
        period_end = datetime.utcfromtimestamp(data["current_period_end"])
        plan = "pro" if status == "active" else "free"

        user = db.query(User).filter(User.stripe_customer_id == customer_id).first()
        if user:
            sub = db.query(Subscription).filter(Subscription.user_id == user.id).first()
            if sub:
                sub.stripe_subscription_id = stripe_sub_id
                sub.stripe_customer_id = customer_id
                sub.plan = plan
                sub.status = status
                sub.current_period_end = period_end
            else:
                new_sub = Subscription(
                    user_id=user.id,
                    stripe_customer_id=customer_id,
                    stripe_subscription_id=stripe_sub_id,
                    plan=plan,
                    status=status,
                    current_period_end=period_end,
                )
                db.add(new_sub)
            db.commit()

    # ── Subscription deleted / canceled ───────────────────
    elif event_type == "customer.subscription.deleted":
        stripe_sub_id = data["id"]
        sub = db.query(Subscription).filter(
            Subscription.stripe_subscription_id == stripe_sub_id
        ).first()
        if sub:
            sub.plan = "free"
            sub.status = "canceled"
            db.commit()

    # ── Invoice payment failed ────────────────────────────
    elif event_type == "invoice.payment_failed":
        customer_id = data["customer"]
        user = db.query(User).filter(User.stripe_customer_id == customer_id).first()
        if user:
            sub = db.query(Subscription).filter(Subscription.user_id == user.id).first()
            if sub:
                sub.status = "past_due"
                db.commit()

    return {"status": "ok"}
