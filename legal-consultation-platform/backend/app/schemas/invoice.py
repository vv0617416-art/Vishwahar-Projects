from pydantic import BaseModel


class InvoiceCreate(BaseModel):
    case_id: int
    amount: int