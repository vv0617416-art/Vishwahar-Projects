from pydantic import BaseModel


class CheckoutResponse(BaseModel):
    checkout_url: str
    session_id: str


class PaymentResponse(BaseModel):
    id: int
    registration_id: int
    stripe_session_id: str | None
    stripe_payment_intent_id: str | None
    amount: int
    currency: str
    status: str

    model_config = {
        "from_attributes": True,
    }