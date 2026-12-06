import stripe

from app.core.config import settings


# ============================================================
# Stripe Configuration
# ============================================================

stripe.api_key = settings.STRIPE_SECRET_KEY


# ============================================================
# Stripe Configuration Check
# ============================================================

def check_stripe_config():
    if not settings.STRIPE_SECRET_KEY:
        raise ValueError(
            "Stripe secret key is not configured"
        )


# ============================================================
# Create Stripe Customer
# ============================================================

def create_stripe_customer(
    email: str,
    name: str,
):
    check_stripe_config()

    return stripe.Customer.create(
        email=email,
        name=name,
    )


# ============================================================
# Create Test Payment Method
# ============================================================

def create_test_payment_method(
    token: str = "tok_visa",
):
    check_stripe_config()

    payment_method = stripe.PaymentMethod.create(
        type="card",
        card={
            "token": token,
        },
    )

    return payment_method


# ============================================================
# Attach Payment Method to Customer
# ============================================================

def attach_payment_method_to_customer(
    customer_id: str,
    payment_method_id: str,
):
    check_stripe_config()

    return stripe.PaymentMethod.attach(
        payment_method_id,
        customer=customer_id,
    )


# ============================================================
# Set Default Payment Method
# ============================================================

def set_default_payment_method(
    customer_id: str,
    payment_method_id: str,
):
    check_stripe_config()

    return stripe.Customer.modify(
        customer_id,
        invoice_settings={
            "default_payment_method": payment_method_id,
        },
    )


# ============================================================
# Create Stripe Product
# ============================================================

def create_stripe_product(
    name: str,
    description: str | None = None,
):
    check_stripe_config()

    return stripe.Product.create(
        name=name,
        description=description,
    )


# ============================================================
# Create Stripe Price
# ============================================================

def create_stripe_price(
    product_id: str,
    amount: float,
):
    check_stripe_config()

    amount_in_cents = int(
        round(amount * 100)
    )

    return stripe.Price.create(
        product=product_id,
        unit_amount=amount_in_cents,
        currency="inr",
        recurring={
            "interval": "month",
        },
    )


# ============================================================
# Create Stripe Subscription
# ============================================================

def create_stripe_subscription(
    customer_id: str,
    price_id: str,
):
    check_stripe_config()

    return stripe.Subscription.create(
        customer=customer_id,
        items=[
            {
                "price": price_id,
            }
        ],
        payment_settings={
            "save_default_payment_method": "on_subscription",
        },
    )


# ============================================================
# Retrieve Stripe Subscription
# ============================================================

def get_stripe_subscription(
    subscription_id: str,
):
    check_stripe_config()

    return stripe.Subscription.retrieve(
        subscription_id
    )


# ============================================================
# Update Stripe Subscription Plan
# ============================================================

def update_stripe_subscription_plan(
    subscription_id: str,
    price_id: str,
):
    check_stripe_config()

    subscription = stripe.Subscription.retrieve(
        subscription_id
    )

    if not subscription.items.data:
        raise ValueError(
            "Stripe subscription has no subscription items"
        )

    subscription_item_id = (
        subscription.items.data[0].id
    )

    return stripe.Subscription.modify(
        subscription_id,
        items=[
            {
                "id": subscription_item_id,
                "price": price_id,
            }
        ],
        proration_behavior="create_prorations",
    )


# ============================================================
# Cancel Stripe Subscription
# ============================================================

def cancel_stripe_subscription(
    subscription_id: str,
):
    check_stripe_config()

    return stripe.Subscription.cancel(
        subscription_id
    )


# ============================================================
# Verify Stripe Webhook
# ============================================================

def verify_stripe_webhook(
    payload: bytes,
    signature: str,
):
    if not settings.STRIPE_WEBHOOK_SECRET:
        raise ValueError(
            "Stripe webhook secret is not configured"
        )

    return stripe.Webhook.construct_event(
        payload,
        signature,
        settings.STRIPE_WEBHOOK_SECRET,
    )