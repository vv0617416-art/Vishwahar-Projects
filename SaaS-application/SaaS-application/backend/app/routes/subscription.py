from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.subscription import Subscription
from app.models.user import User
from app.schemas.course import SubscriptionOut
from app.core.deps import get_current_user, require_instructor
from app.core.config import settings
import stripe

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])


# ── USER — My Subscription ────────────────────────────────
@router.get("/me", response_model=SubscriptionOut)
def my_subscription(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    sub = db.query(Subscription).filter(Subscription.user_id == user.id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="No subscription found")
    return sub


# ── USER — Stripe Checkout (Upgrade to Pro) ────────────────
@router.post("/checkout")
def create_checkout(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not settings.STRIPE_SECRET_KEY or not settings.STRIPE_PRO_PRICE_ID:
        raise HTTPException(status_code=503, detail="Stripe not configured")

    # Stripe customer create or reuse
    customer_id = user.stripe_customer_id
    if not customer_id:
        customer = stripe.Customer.create(email=user.email)
        customer_id = customer.id
        user.stripe_customer_id = customer_id
        db.commit()

    session = stripe.checkout.Session.create(
        customer=customer_id,
        mode="subscription",
        line_items=[{"price": settings.STRIPE_PRO_PRICE_ID, "quantity": 1}],
        success_url=f"{settings.FRONTEND_URL}/app/billing?success=true",
        cancel_url=f"{settings.FRONTEND_URL}/app/billing?canceled=true",
    )
    return {"checkout_url": session.url}


# ── USER — Cancel Subscription ────────────────────────────
@router.post("/cancel")
def cancel_subscription(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    sub = db.query(Subscription).filter(Subscription.user_id == user.id).first()
    if not sub or not sub.stripe_subscription_id:
        raise HTTPException(status_code=400, detail="No active Stripe subscription")

    stripe.Subscription.modify(
        sub.stripe_subscription_id,
        cancel_at_period_end=True,
    )
    sub.status = "canceled"
    db.commit()
    return {"message": "Subscription will be canceled at period end"}


# ── ADMIN — All Subscriptions ─────────────────────────────
@router.get("/", response_model=List[SubscriptionOut])
def all_subscriptions(
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    return db.query(Subscription).all()
