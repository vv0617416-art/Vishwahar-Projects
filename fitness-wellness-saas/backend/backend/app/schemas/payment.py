from pydantic import BaseModel


class PaymentCreate(BaseModel):
    member_id: int
    membership_id: int | None = None
    amount: float


class PaymentResponse(BaseModel):
    id: int
    member_id: int
    membership_id: int | None
    stripe_payment_id: str | None
    amount: float
    status: str

    class Config:
        from_attributes = True


class PaymentCreateResponse(PaymentResponse):
    # Only populated right after /payments/create, so the frontend
    # can confirm the card with Stripe.js. Never stored in the DB.
    client_secret: str | None = None
