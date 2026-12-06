from pydantic import BaseModel


class InvoiceCreate(BaseModel):
    work_order_id: int
    total_amount: float


class InvoiceUpdate(BaseModel):
    total_amount: float
    payment_status: str


class InvoiceResponse(BaseModel):
    id: int
    work_order_id: int
    total_amount: float
    payment_status: str

    class Config:
        from_attributes = True