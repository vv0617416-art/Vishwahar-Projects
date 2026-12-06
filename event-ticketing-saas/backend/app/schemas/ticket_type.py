from pydantic import BaseModel


class TicketTypeCreate(BaseModel):
    event_id: int
    name: str
    price: float
    quantity: int


class TicketTypeResponse(BaseModel):
    id: int
    event_id: int
    name: str
    price: float
    quantity: int

    class Config:
        from_attributes = True