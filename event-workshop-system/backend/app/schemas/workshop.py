from datetime import date as DateType
from datetime import time as TimeType
from typing import Optional

from pydantic import BaseModel, Field

from app.models.workshop import WorkshopStatus


class WorkshopCreate(BaseModel):
    title: str = Field(
        min_length=2,
        max_length=200,
    )
    description: str
    speaker: str = Field(
        min_length=2,
        max_length=150,
    )
    date: DateType
    start_time: TimeType
    end_time: TimeType
    price: int = Field(
        ge=0,
    )
    capacity: int = Field(
        gt=0,
    )


class WorkshopUpdate(BaseModel):
    title: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=200,
    )
    description: Optional[str] = None
    speaker: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    date: Optional[DateType] = None
    start_time: Optional[TimeType] = None
    end_time: Optional[TimeType] = None
    price: Optional[int] = Field(
        default=None,
        ge=0,
    )
    capacity: Optional[int] = Field(
        default=None,
        gt=0,
    )
    status: Optional[WorkshopStatus] = None


class WorkshopResponse(BaseModel):
    id: int
    title: str
    description: str
    speaker: str
    date: DateType
    start_time: TimeType
    end_time: TimeType
    price: int
    capacity: int
    available_seats: int
    status: WorkshopStatus

    model_config = {
        "from_attributes": True,
    }