from datetime import time
from pydantic import BaseModel


class TourDayCreate(BaseModel):
    tour_package_id: int
    day_number: int
    title: str
    description: str | None = None


class TourDayResponse(TourDayCreate):
    id: int

    class Config:
        from_attributes = True


class ItineraryActivityCreate(BaseModel):
    tour_day_id: int
    activity_name: str
    location: str
    start_time: time | None = None
    end_time: time | None = None
    description: str | None = None


class ItineraryActivityResponse(ItineraryActivityCreate):
    id: int

    class Config:
        from_attributes = True