import os
import stripe

from dotenv import load_dotenv

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.subscription import Subscription
from app.models.organization import Organization
from app.models.user import User

from app.schemas.subscription import SubscriptionCreate

from app.core.deps import (
    get_current_user,
    require_role
)

from app.services.subscription import PLANS

from app.services.stripe_service import (
    create_stripe_customer,
    create_checkout_session
)


load_dotenv()

stripe.api_key = os.getenv(
    "STRIPE_SECRET_KEY"
)


router = APIRouter(
    prefix="/subscriptions",
    tags=["Subscriptions"]
)


# =========================================================
# GET PLANS
# =========================================================

@router.get("/plans")
def get_plans():

    return PLANS


# =========================================================
# SUPER ADMIN - GET ALL SUBSCRIPTIONS
# =========================================================

@router.get("/all")
def get_all_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("super_admin")
    )
):

    organizations = db.query(
        Organization
    ).all()

    subscriptions = []

    active_count = 0
    inactive_count = 0

    for organization in organizations:

        subscription = db.query(
            Subscription
        ).filter(
            Subscription.organization_id ==
            organization.id
        ).first()

        if subscription:

            if subscription.status == "active":
                active_count += 1
            else:
                inactive_count += 1

            subscriptions.append({

                "id":
                    subscription.id,

                "organization_id":
                    organization.id,

                "organization_name":
                    organization.name,

                "plan":
                    subscription.plan,

                "status":
                    subscription.status,

                # ADDED
                "created_at":
                    subscription.created_at

            })

        else:

            inactive_count += 1

            subscriptions.append({

                "id":
                    None,

                "organization_id":
                    organization.id,

                "organization_name":
                    organization.name,

                "plan":
                    "No Plan",

                "status":
                    "inactive",

                # No subscription means no created date
                "created_at":
                    None

            })

    return {

        "total_subscriptions":
            len(subscriptions),

        "active_subscriptions":
            active_count,

        "inactive_subscriptions":
            inactive_count,

        "subscriptions":
            subscriptions

    }


# =========================================================
# GET MY SUBSCRIPTION
# =========================================================

@router.get("/my-subscription")
def get_my_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id
    ).first()

    if not subscription:

        return {
            "message":
                "No subscription found"
        }

    return subscription


# =========================================================
# CREATE / CHANGE SUBSCRIPTION
# =========================================================

@router.post("/")
def create_subscription(
    data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    if data.plan not in PLANS:

        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan"
        )

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        current_user.organization_id
    ).first()

    if not organization:

        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id
    ).first()

    if subscription:

        subscription.plan = data.plan
        subscription.status = "active"

    else:

        subscription = Subscription(

            organization_id=
                current_user.organization_id,

            plan=
                data.plan,

            status=
                "active"

        )

        db.add(subscription)

    organization.subscription_plan = data.plan

    db.commit()
    db.refresh(subscription)

    return {

        "message":
            "Subscription updated successfully",

        "plan":
            data.plan,

        "status":
            subscription.status,

        "created_at":
            subscription.created_at

    }


# =========================================================
# CANCEL SUBSCRIPTION
# =========================================================

@router.delete("/")
def cancel_subscription(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id
    ).first()

    if not subscription:

        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    subscription.status = "cancelled"

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        current_user.organization_id
    ).first()

    if organization:

        organization.subscription_plan = "No Plan"

    db.commit()

    return {

        "message":
            "Subscription cancelled successfully"

    }


# =========================================================
# CREATE STRIPE CHECKOUT
# =========================================================

@router.post("/checkout")
def create_checkout(
    data: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    if data.plan not in PLANS:

        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan"
        )

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        current_user.organization_id
    ).first()

    if not organization:

        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    if not organization.stripe_customer_id:

        customer = create_stripe_customer(
            organization.name,
            current_user.email
        )

        organization.stripe_customer_id = customer.id

        db.commit()

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id
    ).first()

    if subscription:

        subscription.plan = data.plan
        subscription.status = "pending"

    else:

        subscription = Subscription(

            organization_id=
                current_user.organization_id,

            plan=
                data.plan,

            status=
                "pending"

        )

        db.add(subscription)

    db.commit()
    db.refresh(subscription)

    # =====================================================
    # CREATE STRIPE CHECKOUT
    # =====================================================

    try:

        session = create_checkout_session(

            customer_id=
                organization.stripe_customer_id,

            plan=
                data.plan,

            success_url=
                "http://localhost:5173/subscription/success?session_id={CHECKOUT_SESSION_ID}",

            cancel_url=
                "http://localhost:5173/subscription/cancel",

            metadata={

                "organization_id":
                    str(
                        current_user.organization_id
                    ),

                "subscription_id":
                    str(subscription.id),

                "plan":
                    data.plan

            }

        )

    except Exception as e:

        subscription.status = "failed"

        db.commit()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    return {

        "message":
            "Stripe checkout created",

        "checkout_url":
            session.url

    }


# =========================================================
# VERIFY STRIPE CHECKOUT SESSION
# =========================================================

@router.get("/verify-session")
def verify_checkout_session(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    try:

        session = stripe.checkout.Session.retrieve(
            session_id
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid Stripe checkout session"
        )

    # =====================================================
    # PAYMENT CHECK
    # =====================================================

    if session.payment_status != "paid":

        raise HTTPException(
            status_code=400,
            detail="Payment not completed"
        )

    # =====================================================
    # METADATA
    # =====================================================

    metadata = getattr(
        session,
        "metadata",
        None
    )

    organization_id = None
    subscription_id = None
    plan = None

    if metadata:

        organization_id = getattr(
            metadata,
            "organization_id",
            None
        )

        subscription_id = getattr(
            metadata,
            "subscription_id",
            None
        )

        plan = getattr(
            metadata,
            "plan",
            None
        )

    if not organization_id:

        raise HTTPException(
            status_code=400,
            detail="Organization metadata missing"
        )

    if int(organization_id) != current_user.organization_id:

        raise HTTPException(
            status_code=403,
            detail="Invalid organization"
        )

    # =====================================================
    # FIND SUBSCRIPTION
    # =====================================================

    subscription = None

    if subscription_id:

        try:

            subscription = db.query(
                Subscription
            ).filter(
                Subscription.id ==
                int(subscription_id)
            ).first()

        except:

            subscription = None

    if not subscription:

        subscription = db.query(
            Subscription
        ).filter(
            Subscription.organization_id ==
            current_user.organization_id
        ).first()

    if not subscription:

        raise HTTPException(
            status_code=404,
            detail="Subscription not found"
        )

    # =====================================================
    # ACTIVATE
    # =====================================================

    if plan:

        subscription.plan = plan

    subscription.status = "active"

    stripe_subscription_id = getattr(
        session,
        "subscription",
        None
    )

    if stripe_subscription_id:

        subscription.stripe_subscription_id = (
            stripe_subscription_id
        )

    organization = db.query(
        Organization
    ).filter(
        Organization.id ==
        current_user.organization_id
    ).first()

    if organization:

        organization.subscription_plan = subscription.plan

    db.commit()
    db.refresh(subscription)

    return {

        "message":
            "Subscription activated successfully",

        "plan":
            subscription.plan,

        "status":
            subscription.status,

        "stripe_subscription_id":
            subscription.stripe_subscription_id,

        "created_at":
            subscription.created_at

    }


# =========================================================
# STRIPE WEBHOOK
# =========================================================

@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    payload = await request.body()

    webhook_secret = os.getenv(
        "STRIPE_WEBHOOK_SECRET"
    )

    signature = request.headers.get(
        "stripe-signature"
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

    event_type = event["type"]

    # =====================================================
    # CHECKOUT COMPLETED
    # =====================================================

    if event_type == "checkout.session.completed":

        session = event["data"]["object"]

        metadata = getattr(
            session,
            "metadata",
            None
        )

        organization_id = None
        subscription_id = None
        plan = None

        if metadata:

            organization_id = getattr(
                metadata,
                "organization_id",
                None
            )

            subscription_id = getattr(
                metadata,
                "subscription_id",
                None
            )

            plan = getattr(
                metadata,
                "plan",
                None
            )

        subscription = None

        if subscription_id:

            try:

                subscription = db.query(
                    Subscription
                ).filter(
                    Subscription.id ==
                    int(subscription_id)
                ).first()

            except:

                subscription = None

        if not subscription and organization_id:

            subscription = db.query(
                Subscription
            ).filter(
                Subscription.organization_id ==
                int(organization_id)
            ).first()

        if subscription:

            if plan:

                subscription.plan = plan

            subscription.status = "active"

            stripe_subscription_id = getattr(
                session,
                "subscription",
                None
            )

            if stripe_subscription_id:

                subscription.stripe_subscription_id = (
                    stripe_subscription_id
                )

            organization = db.query(
                Organization
            ).filter(
                Organization.id ==
                subscription.organization_id
            ).first()

            if organization:

                organization.subscription_plan = (
                    subscription.plan
                )

            db.commit()

    # =====================================================
    # CHECKOUT EXPIRED
    # =====================================================

    elif event_type == "checkout.session.expired":

        session = event["data"]["object"]

        metadata = getattr(
            session,
            "metadata",
            None
        )

        if metadata:

            subscription_id = getattr(
                metadata,
                "subscription_id",
                None
            )

            if subscription_id:

                subscription = db.query(
                    Subscription
                ).filter(
                    Subscription.id ==
                    int(subscription_id)
                ).first()

                if (
                    subscription
                    and
                    subscription.status == "pending"
                ):

                    subscription.status = "cancelled"

                    db.commit()

    # =====================================================
    # SUBSCRIPTION UPDATED
    # =====================================================

    elif event_type == "customer.subscription.updated":

        stripe_subscription = event["data"]["object"]

        subscription = db.query(
            Subscription
        ).filter(
            Subscription.stripe_subscription_id ==
            stripe_subscription["id"]
        ).first()

        if subscription:

            stripe_status = stripe_subscription["status"]

            if stripe_status in [
                "active",
                "trialing"
            ]:

                subscription.status = "active"

            elif stripe_status in [
                "canceled",
                "unpaid"
            ]:

                subscription.status = "cancelled"

            else:

                subscription.status = stripe_status

            db.commit()

    # =====================================================
    # SUBSCRIPTION DELETED
    # =====================================================

    elif event_type == "customer.subscription.deleted":

        stripe_subscription = event["data"]["object"]

        subscription = db.query(
            Subscription
        ).filter(
            Subscription.stripe_subscription_id ==
            stripe_subscription["id"]
        ).first()

        if subscription:

            subscription.status = "cancelled"

            organization = db.query(
                Organization
            ).filter(
                Organization.id ==
                subscription.organization_id
            ).first()

            if organization:

                organization.subscription_plan = "No Plan"

            db.commit()

    return {

        "message":
            "Webhook received"

    }