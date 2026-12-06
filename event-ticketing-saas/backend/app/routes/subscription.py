from datetime import datetime, timedelta

import stripe

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.subscription_plan import SubscriptionPlan
from app.models.organizer_subscription import OrganizerSubscription

from app.schemas.subscription_plan import (
    SubscriptionPlanCreate,
    SubscriptionPlanResponse,
)

from app.schemas.organizer_subscription import (
    OrganizerSubscriptionResponse,
)

from app.core.deps import (
    get_super_admin,
    get_organizer,
)

from app.core.config import settings


# =========================================================
# STRIPE CONFIGURATION
# =========================================================

stripe.api_key = settings.STRIPE_SECRET_KEY

FRONTEND_URL = "http://localhost:5173"


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)


# =========================================================
# REQUEST SCHEMA
# =========================================================

class SubscriptionCheckoutRequest(BaseModel):
    plan_id: int


# =========================================================
# SUPER ADMIN - CREATE SUBSCRIPTION PLAN
# =========================================================

@router.post(
    "/plans",
    response_model=SubscriptionPlanResponse
)
def create_subscription_plan(
    plan: SubscriptionPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    existing_plan = (
        db.query(SubscriptionPlan)
        .filter(
            SubscriptionPlan.name == plan.name
        )
        .first()
    )

    if existing_plan:
        raise HTTPException(
            status_code=400,
            detail="Subscription plan already exists"
        )

    new_plan = SubscriptionPlan(
        name=plan.name,
        description=plan.description,
        price=plan.price,
        duration_days=plan.duration_days,
        max_events=plan.max_events,
        status=plan.status,
        is_active=plan.is_active
    )

    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    return new_plan


# =========================================================
# SUPER ADMIN - GET ALL SUBSCRIPTION PLANS
# =========================================================

@router.get(
    "/plans",
    response_model=list[SubscriptionPlanResponse]
)
def get_subscription_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    return (
        db.query(SubscriptionPlan)
        .order_by(
            SubscriptionPlan.id.asc()
        )
        .all()
    )


# =========================================================
# ORGANIZER - GET AVAILABLE PLANS
# =========================================================

@router.get(
    "/available-plans",
    response_model=list[SubscriptionPlanResponse]
)
def get_available_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    return (
        db.query(SubscriptionPlan)
        .filter(
            SubscriptionPlan.status == "active",
            SubscriptionPlan.is_active == True
        )
        .order_by(
            SubscriptionPlan.price.asc()
        )
        .all()
    )


# =========================================================
# ORGANIZER - CREATE STRIPE CHECKOUT SESSION
# =========================================================

@router.post("/subscribe")
def subscribe_to_plan(
    request: SubscriptionCheckoutRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    

    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Stripe secret key is not configured"
        )

  

    plan = (
        db.query(SubscriptionPlan)
        .filter(
            SubscriptionPlan.id == request.plan_id,
            SubscriptionPlan.status == "active",
            SubscriptionPlan.is_active == True
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Subscription plan not found"
        )



    existing_subscription = (
        db.query(OrganizerSubscription)
        .filter(
            OrganizerSubscription.organizer_id
            == current_user.id,
            OrganizerSubscription.status
            == "active"
        )
        .first()
    )

    if existing_subscription:
        raise HTTPException(
            status_code=400,
            detail="Organizer already has an active subscription"
        )

   

    if plan.price <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan price"
        )

    

    stripe_amount = int(
        round(plan.price * 100)
    )

    

    try:

        checkout_session = stripe.checkout.Session.create(

            mode="payment",

            payment_method_types=[
                "card"
            ],

            line_items=[
                {
                    "price_data": {
                        "currency": "inr",

                        "product_data": {
                            "name": plan.name,

                            "description": (
                                plan.description
                                or "Organizer subscription plan"
                            ),
                        },

                        "unit_amount": stripe_amount,
                    },

                    "quantity": 1,
                }
            ],

            

            metadata={
                "organizer_id": str(
                    current_user.id
                ),

                "plan_id": str(
                    plan.id
                ),

                "subscription_type": (
                    "organizer_subscription"
                ),
            },

            

            success_url=(
                f"{FRONTEND_URL}"
                "/subscription-success"
                "?session_id={CHECKOUT_SESSION_ID}"
            ),

            

            cancel_url=(
                f"{FRONTEND_URL}"
                "/subscription"
                "?payment=cancelled"
            ),
        )

    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )



    return {
        "message": "Stripe checkout session created",
        "checkout_url": checkout_session.url,
        "session_id": checkout_session.id,
        "plan_id": plan.id,
        "amount": plan.price,
    }




@router.post("/verify-payment")
def verify_subscription_payment(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    

    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Stripe secret key is not configured"
        )

   

    try:

        session = stripe.checkout.Session.retrieve(
            session_id
        )

    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )



    if session.payment_status != "paid":

        raise HTTPException(
            status_code=400,
            detail="Payment has not been completed"
        )

    

    metadata = session.metadata

    if metadata is None:

        raise HTTPException(
            status_code=400,
            detail="Subscription metadata not found"
        )

    

    try:

        organizer_id = metadata["organizer_id"]

        plan_id = metadata["plan_id"]

        subscription_type = (
            metadata["subscription_type"]
        )

    except KeyError as e:

        raise HTTPException(
            status_code=400,
            detail=(
                "Missing Stripe metadata: "
                f"{str(e)}"
            )
        )

   

    if subscription_type != "organizer_subscription":

        raise HTTPException(
            status_code=400,
            detail="Invalid subscription payment"
        )

  

    try:

        organizer_id = int(
            organizer_id
        )

        plan_id = int(
            plan_id
        )

    except (TypeError, ValueError):

        raise HTTPException(
            status_code=400,
            detail="Invalid subscription metadata"
        )

   

    if organizer_id != current_user.id:

        raise HTTPException(
            status_code=403,
            detail="Payment does not belong to this organizer"
        )

    

    plan = (
        db.query(SubscriptionPlan)
        .filter(
            SubscriptionPlan.id == plan_id,
            SubscriptionPlan.status == "active",
            SubscriptionPlan.is_active == True
        )
        .first()
    )

    if not plan:

        raise HTTPException(
            status_code=404,
            detail="Subscription plan not found"
        )

 

    existing_subscription = (
        db.query(OrganizerSubscription)
        .filter(
            OrganizerSubscription.organizer_id
            == current_user.id,
            OrganizerSubscription.status
            == "active"
        )
        .first()
    )

    if existing_subscription:

        return {
            "message":
                "Subscription already activated",

            "subscription_id":
                existing_subscription.id,

            "status":
                existing_subscription.status,
        }


    start_date = datetime.utcnow()

    end_date = (
        start_date
        + timedelta(
            days=plan.duration_days
        )
    )

  

    new_subscription = OrganizerSubscription(
        organizer_id=current_user.id,
        plan_id=plan.id,
        start_date=start_date,
        end_date=end_date,
        status="active"
    )

    db.add(
        new_subscription
    )

    db.commit()

    db.refresh(
        new_subscription
    )



    return {
        "message":
            "Payment verified and subscription activated",

        "subscription_id":
            new_subscription.id,

        "plan_id":
            new_subscription.plan_id,

        "start_date":
            new_subscription.start_date,

        "end_date":
            new_subscription.end_date,

        "status":
            new_subscription.status,
    }



@router.get(
    "/my-subscription",
    response_model=OrganizerSubscriptionResponse
)
def get_my_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    subscription = (
        db.query(OrganizerSubscription)
        .filter(
            OrganizerSubscription.organizer_id
            == current_user.id,
            OrganizerSubscription.status
            == "active"
        )
        .first()
    )

    if not subscription:

        raise HTTPException(
            status_code=404,
            detail="No active subscription found"
        )

    return subscription




@router.patch(
    "/cancel",
    response_model=OrganizerSubscriptionResponse
)
def cancel_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_organizer)
):

    subscription = (
        db.query(OrganizerSubscription)
        .filter(
            OrganizerSubscription.organizer_id
            == current_user.id,
            OrganizerSubscription.status
            == "active"
        )
        .first()
    )

    if not subscription:

        raise HTTPException(
            status_code=404,
            detail="No active subscription found"
        )

    subscription.status = "cancelled"

    db.commit()

    db.refresh(
        subscription
    )

    return subscription