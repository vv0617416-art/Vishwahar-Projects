from pydantic import BaseModel


class TicketCreate(BaseModel):
    booking_id: int
    ticket_type_id: int


class TicketResponse(BaseModel):
    id: int
    booking_id: int
    ticket_type_id: int
    qr_code: str | None = None
    ticket_pdf: str | None = None
    is_used: bool

class TicketScanRequest(BaseModel):
    ticket_id: int
    class Config:
        from_attributes = True