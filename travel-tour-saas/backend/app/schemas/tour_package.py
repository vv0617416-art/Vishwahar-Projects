from pydantic import BaseModel


class TourPackageCreate(BaseModel):
    title: str
    description: str | None = None
    destination_id: int
    price: float
    duration_days: int
    max_capacity: int
    status: str = "Draft"


class TourPackageResponse(BaseModel):
    id: int
    organization_id: int
    title: str
    description: str | None
    destination_id: int
    price: float
    duration_days: int
    max_capacity: int
    available_slots: int
    status: str

    class Config:
        from_attributes = True