import os
import stripe

from dotenv import load_dotenv

load_dotenv()

stripe.api_key = os.getenv(
    "STRIPE_SECRET_KEY"
)




PRICE_IDS = {

    "Starter":
        os.getenv(
            "STRIPE_STARTER_PRICE_ID"
        ),

    "Professional":
        os.getenv(
            "STRIPE_PROFESSIONAL_PRICE_ID"
        ),

    "Enterprise":
        os.getenv(
            "STRIPE_ENTERPRISE_PRICE_ID"
        )

}




def create_stripe_customer(
    name: str,
    email: str
):

    customer = stripe.Customer.create(

        name=name,

        email=email

    )

    return customer




def create_checkout_session(
    customer_id: str,
    plan: str,
    success_url: str,
    cancel_url: str,
    metadata: dict | None = None
):

   

    price_id = PRICE_IDS.get(plan)


    if not price_id:

        raise ValueError(
            "Stripe price ID not configured"
        )


  
    session = stripe.checkout.Session.create(

        customer=customer_id,

        mode="subscription",

        line_items=[

            {

                "price":
                    price_id,

                "quantity":
                    1

            }

        ],

        # Metadata for Checkout Session
        metadata=metadata or {},


        # Metadata for Stripe Subscription
        subscription_data={

            "metadata":
                metadata or {}

        },


        success_url=
            success_url,

        cancel_url=
            cancel_url

    )


    return session