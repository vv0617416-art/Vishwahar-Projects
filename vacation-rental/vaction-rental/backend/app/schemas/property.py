from pydantic import BaseModel

class PropertyCreate(BaseModel):
    title: str
    description: str
    location: str
    price_per_night: float
    max_guests: int