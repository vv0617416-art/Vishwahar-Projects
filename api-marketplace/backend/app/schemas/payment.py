from pydantic import BaseModel, Field


class TestPaymentMethodRequest(BaseModel):

    token: str = Field(
        default="tok_visa",
        description="Stripe test token",
    )


class SubscriptionPaymentRequest(BaseModel):

    payment_method_id: str = Field(
        ...,
        min_length=3,
        description="Stripe PaymentMethod ID",
    )


class SubscriptionPlanChangeRequest(BaseModel):

    plan_id: int = Field(
        ...,
        gt=0,
        description="New API plan ID",
    )