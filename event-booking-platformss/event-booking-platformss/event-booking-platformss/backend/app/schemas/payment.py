from pydantic import BaseModel


class CreatePaymentSession(BaseModel):

    booking_id: int 