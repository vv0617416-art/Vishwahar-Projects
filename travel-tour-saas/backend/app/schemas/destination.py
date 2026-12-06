from pydantic import BaseModel


class DestinationCreate(BaseModel):
    name: str
    country: str
    latitude: float
    longitude: float
    description: str | None = None


class DestinationResponse(DestinationCreate):
    id: int

    class Config:
        from_attributes = True