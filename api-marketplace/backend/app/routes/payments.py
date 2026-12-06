import stripe

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_db, require_role

from app.models.api import API
from app.models.api_plan import APIPlan
from app.models.subscription import Subscription
from app.models.user import User

from app.schemas.payment import (
    TestPaymentMethodRequest,
    SubscriptionPaymentRequest,
    SubscriptionPlanChangeRequest,
)

from app.services.stripe_service import (
    create_test_payment_method,
    create_stripe_customer,
    attach_payment_method_to_customer,
    set_default_payment_method,
    create_stripe_product,
    create_stripe_price,
    create_stripe_subscription,
    update_stripe_subscription_plan,
)

from app.services.email_service import (
    send_subscription_activated_email,
    send_payment_failed_email,
)


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


# ============================================================
# Create Test PaymentMethod
# ============================================================

@router.post(
    "/test/payment-method",
)
def create_test_payment_method_endpoint(
    request: TestPaymentMethodRequest,
    current_user: User = Depends(
        require_role("developer")
    ),
):
    try:
        payment_method = create_test_payment_method(
            token=request.token
        )

    except stripe.error.StripeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe error: {str(exc)}",
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"PaymentMethod creation failed: {str(exc)}",
        )

    return {
        "message": "Test PaymentMethod created successfully",
        "payment_method_id": payment_method.id,
        "type": payment_method.type,
        "card_brand": payment_method.card.brand,
        "card_last4": payment_method.card.last4,
    }


# ============================================================
# Create Subscription Payment
# ============================================================

@router.post(
    "/subscriptions/{subscription_id}",
)
def create_subscription_payment(
    subscription_id: int,
    request: SubscriptionPaymentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("developer")
    ),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id,
            Subscription.developer_id == current_user.id,
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    if subscription.status == "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Subscription is already active",
        )

    api = (
        db.query(API)
        .filter(
            API.id == subscription.api_id
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == subscription.plan_id,
            APIPlan.api_id == api.id,
            APIPlan.is_active == True,
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API plan not found",
        )

    try:

        # ----------------------------------------------------
        # Create Stripe Customer
        # ----------------------------------------------------

        customer = create_stripe_customer(
            email=current_user.email,
            name=current_user.name,
        )

        # ----------------------------------------------------
        # Attach PaymentMethod
        # ----------------------------------------------------

        attach_payment_method_to_customer(
            customer_id=customer.id,
            payment_method_id=request.payment_method_id,
        )

        # ----------------------------------------------------
        # Set Default PaymentMethod
        # ----------------------------------------------------

        set_default_payment_method(
            customer_id=customer.id,
            payment_method_id=request.payment_method_id,
        )

        # ----------------------------------------------------
        # Create Product
        # ----------------------------------------------------

        product = create_stripe_product(
            name=f"{api.name} - {plan.name}",
            description=api.description,
        )

        # ----------------------------------------------------
        # Create Price
        # ----------------------------------------------------

        price = create_stripe_price(
            product_id=product.id,
            amount=float(plan.price),
        )

        # ----------------------------------------------------
        # Create Subscription
        # ----------------------------------------------------

        stripe_subscription = create_stripe_subscription(
            customer_id=customer.id,
            price_id=price.id,
        )

    except stripe.error.CardError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe card error: {str(exc)}",
        )

    except stripe.error.StripeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe error: {str(exc)}",
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe payment creation failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # Save Subscription
    # --------------------------------------------------------

    subscription.stripe_subscription_id = (
        stripe_subscription.id
    )

    stripe_status = stripe_subscription.status

    if stripe_status == "active":
        subscription.status = "ACTIVE"

    elif stripe_status in [
        "canceled",
        "incomplete_expired",
    ]:
        subscription.status = "CANCELLED"

    else:
        subscription.status = "PENDING"

    db.commit()
    db.refresh(subscription)

    # --------------------------------------------------------
    # Send Activation Email
    # --------------------------------------------------------

    if subscription.status == "ACTIVE":
        try:
            send_subscription_activated_email(
                recipient=current_user.email,
                api_name=api.name,
            )
        except Exception:
            pass

    return {
        "message": "Stripe subscription created successfully",
        "subscription_id": subscription.id,
        "stripe_subscription_id": stripe_subscription.id,
        "stripe_status": stripe_status,
        "local_status": subscription.status,
    }


# ============================================================
# Upgrade / Downgrade Subscription Plan
# ============================================================

@router.post(
    "/subscriptions/{subscription_id}/change-plan",
)
def change_subscription_plan(
    subscription_id: int,
    request: SubscriptionPlanChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("developer")
    ),
):
    # --------------------------------------------------------
    # Get Subscription
    # --------------------------------------------------------

    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == subscription_id,
            Subscription.developer_id == current_user.id,
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    # --------------------------------------------------------
    # Check Subscription Status
    # --------------------------------------------------------

    if subscription.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active subscriptions can change plans",
        )

    # --------------------------------------------------------
    # Check Stripe Subscription
    # --------------------------------------------------------

    if not subscription.stripe_subscription_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stripe subscription not found",
        )

    # --------------------------------------------------------
    # Get Current Plan
    # --------------------------------------------------------

    current_plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == subscription.plan_id,
            APIPlan.api_id == subscription.api_id,
        )
        .first()
    )

    if not current_plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Current subscription plan not found",
        )

    # --------------------------------------------------------
    # Get New Plan
    # --------------------------------------------------------

    new_plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == request.plan_id,
            APIPlan.api_id == subscription.api_id,
            APIPlan.is_active == True,
        )
        .first()
    )

    if not new_plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="New API plan not found",
        )

    # --------------------------------------------------------
    # Same Plan Check
    # --------------------------------------------------------

    if new_plan.id == current_plan.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are already subscribed to this plan",
        )

    # --------------------------------------------------------
    # Determine Upgrade / Downgrade
    # --------------------------------------------------------

    if new_plan.price > current_plan.price:
        change_type = "UPGRADE"

    elif new_plan.price < current_plan.price:
        change_type = "DOWNGRADE"

    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Plan price is the same",
        )

    try:

        # ----------------------------------------------------
        # Get API
        # ----------------------------------------------------

        api = (
            db.query(API)
            .filter(
                API.id == subscription.api_id
            )
            .first()
        )

        if not api:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="API not found",
            )

        # ----------------------------------------------------
        # Create Stripe Product
        # ----------------------------------------------------

        product = create_stripe_product(
            name=f"{api.name} - {new_plan.name}",
            description=api.description,
        )

        # ----------------------------------------------------
        # Create New Stripe Price
        # ----------------------------------------------------

        price = create_stripe_price(
            product_id=product.id,
            amount=float(new_plan.price),
        )

        # ----------------------------------------------------
        # Update Stripe Subscription
        # ----------------------------------------------------

        stripe_subscription = (
            update_stripe_subscription_plan(
                subscription_id=(
                    subscription.stripe_subscription_id
                ),
                price_id=price.id,
            )
        )

    except stripe.error.CardError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe card error: {str(exc)}",
        )

    except stripe.error.StripeError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Stripe error: {str(exc)}",
        )

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Plan change failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # Update Local Subscription
    # --------------------------------------------------------

    subscription.plan_id = new_plan.id

    stripe_status = stripe_subscription.status

    if stripe_status == "active":
        subscription.status = "ACTIVE"

    elif stripe_status in [
        "canceled",
        "incomplete_expired",
    ]:
        subscription.status = "CANCELLED"

    else:
        subscription.status = "PENDING"

    db.commit()
    db.refresh(subscription)

    return {
        "message": (
            "Subscription plan changed successfully"
        ),
        "subscription_id": subscription.id,
        "change_type": change_type,
        "previous_plan_id": current_plan.id,
        "new_plan_id": new_plan.id,
        "previous_plan_name": current_plan.name,
        "new_plan_name": new_plan.name,
        "previous_price": current_plan.price,
        "new_price": new_plan.price,
        "stripe_subscription_id": (
            subscription.stripe_subscription_id
        ),
        "stripe_status": stripe_status,
        "local_status": subscription.status,
    }


# ============================================================
# Get Subscription ID From Stripe Invoice
# ============================================================

def get_invoice_subscription_id(invoice_data):

    # --------------------------------------------------------
    # Common Stripe invoice structure
    # --------------------------------------------------------

    subscription_id = invoice_data.get(
        "subscription"
    )

    if isinstance(subscription_id, str):
        return subscription_id

    # --------------------------------------------------------
    # Subscription returned as object
    # --------------------------------------------------------

    if subscription_id:

        if isinstance(subscription_id, dict):
            return subscription_id.get("id")

        if hasattr(subscription_id, "id"):
            return subscription_id.id

    # --------------------------------------------------------
    # Newer invoice structure
    # --------------------------------------------------------

    parent = invoice_data.get("parent")

    if parent:

        if isinstance(parent, dict):

            subscription_details = parent.get(
                "subscription_details"
            )

            if subscription_details:

                if isinstance(
                    subscription_details,
                    dict,
                ):

                    subscription_id = (
                        subscription_details.get(
                            "subscription"
                        )
                    )

                    if isinstance(
                        subscription_id,
                        str,
                    ):
                        return subscription_id

                    if isinstance(
                        subscription_id,
                        dict,
                    ):
                        return subscription_id.get(
                            "id"
                        )

            return None

        if hasattr(
            parent,
            "subscription_details",
        ):

            subscription_details = (
                parent.subscription_details
            )

            if subscription_details:

                if hasattr(
                    subscription_details,
                    "subscription",
                ):

                    subscription_id = (
                        subscription_details.subscription
                    )

                    if isinstance(
                        subscription_id,
                        str,
                    ):
                        return subscription_id

                    if hasattr(
                        subscription_id,
                        "id",
                    ):
                        return subscription_id.id

    return None


# ============================================================
# Update Local Subscription Status
# ============================================================

def update_local_subscription_status(
    db: Session,
    stripe_subscription_id: str,
    new_status: str,
):

    if not stripe_subscription_id:
        return False

    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.stripe_subscription_id
            == stripe_subscription_id
        )
        .first()
    )

    if not subscription:
        return False

    subscription.status = new_status

    db.commit()

    return True


# ============================================================
# Stripe Webhook
# ============================================================

@router.post(
    "/stripe/webhook",
)
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
):

    payload = await request.body()

    signature = request.headers.get(
        "stripe-signature"
    )

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stripe signature is required",
        )

    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe webhook secret is not configured",
        )

    # ========================================================
    # Verify Stripe Event
    # ========================================================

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
            detail="Invalid Stripe webhook signature",
        )

    # IMPORTANT:
    # Stripe returns Event object, not normal Python dict.

    event_type = event["type"]

    event_data = event["data"]["object"]

    # ========================================================
    # Subscription Created
    # ========================================================

    if event_type == "customer.subscription.created":

        stripe_subscription_id = event_data.get(
            "id"
        )

        stripe_status = event_data.get(
            "status"
        )

        if stripe_status == "active":

            local_status = "ACTIVE"

        elif stripe_status in [
            "canceled",
            "incomplete_expired",
        ]:

            local_status = "CANCELLED"

        else:

            local_status = "PENDING"

        if stripe_subscription_id:

            try:

                update_local_subscription_status(
                    db=db,
                    stripe_subscription_id=(
                        stripe_subscription_id
                    ),
                    new_status=local_status,
                )

            except Exception:

                db.rollback()

    # ========================================================
    # Subscription Updated
    # ========================================================

    elif event_type == "customer.subscription.updated":

        stripe_subscription_id = event_data.get(
            "id"
        )

        stripe_status = event_data.get(
            "status"
        )

        if stripe_status == "active":

            local_status = "ACTIVE"

        elif stripe_status in [
            "canceled",
            "unpaid",
            "incomplete_expired",
        ]:

            local_status = "CANCELLED"

        else:

            local_status = "PENDING"

        if stripe_subscription_id:

            try:

                update_local_subscription_status(
                    db=db,
                    stripe_subscription_id=(
                        stripe_subscription_id
                    ),
                    new_status=local_status,
                )

            except Exception:

                db.rollback()

    # ========================================================
    # Subscription Deleted
    # ========================================================

    elif event_type == "customer.subscription.deleted":

        stripe_subscription_id = event_data.get(
            "id"
        )

        if stripe_subscription_id:

            try:

                update_local_subscription_status(
                    db=db,
                    stripe_subscription_id=(
                        stripe_subscription_id
                    ),
                    new_status="CANCELLED",
                )

            except Exception:

                db.rollback()

    # ========================================================
    # Successful Invoice Payment
    # ========================================================

    elif event_type == "invoice.payment_succeeded":

        try:

            stripe_subscription_id = (
                get_invoice_subscription_id(
                    event_data
                )
            )

            if stripe_subscription_id:

                subscription = (
                    db.query(Subscription)
                    .filter(
                        Subscription.stripe_subscription_id
                        == stripe_subscription_id
                    )
                    .first()
                )

                if subscription:

                    subscription.status = "ACTIVE"

                    db.commit()

                    developer = (
                        db.query(User)
                        .filter(
                            User.id
                            == subscription.developer_id
                        )
                        .first()
                    )

                    api = (
                        db.query(API)
                        .filter(
                            API.id
                            == subscription.api_id
                        )
                        .first()
                    )

                    if developer and api:
                        try:
                            send_subscription_activated_email(
                                recipient=developer.email,
                                api_name=api.name,
                            )
                        except Exception:
                            pass

        except Exception:

            db.rollback()

    # ========================================================
    # Failed Invoice Payment
    # ========================================================

    elif event_type == "invoice.payment_failed":

        try:

            stripe_subscription_id = (
                get_invoice_subscription_id(
                    event_data
                )
            )

            if stripe_subscription_id:

                subscription = (
                    db.query(Subscription)
                    .filter(
                        Subscription.stripe_subscription_id
                        == stripe_subscription_id
                    )
                    .first()
                )

                if subscription:

                    subscription.status = "PENDING"

                    db.commit()

                    developer = (
                        db.query(User)
                        .filter(
                            User.id
                            == subscription.developer_id
                        )
                        .first()
                    )

                    api = (
                        db.query(API)
                        .filter(
                            API.id
                            == subscription.api_id
                        )
                        .first()
                    )

                    if developer and api:
                        try:
                            send_payment_failed_email(
                                recipient=developer.email,
                                api_name=api.name,
                            )
                        except Exception:
                            pass

        except Exception:

            db.rollback()

    # ========================================================
    # Other Stripe Events
    # ========================================================

    else:

        # These events don't need local DB updates.

        pass

    # ========================================================
    # Acknowledge Stripe Event
    # ========================================================

    return {
        "received": True,
        "event_type": event_type,
    }