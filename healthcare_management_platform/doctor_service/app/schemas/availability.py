from pydantic import BaseModel, Field, ConfigDict, model_validator

from datetime import time


class AvailabilityCreate(BaseModel):

    doctor_id: int = Field(gt=0)

    day_of_week: int = Field(ge=0, le=6)

    start_time: time

    end_time: time

    slot_duration_minutes: int = Field(default=30, gt=0)

    is_available: bool = True

    @model_validator(mode="after")
    def validate_working_hours(self):

        if self.start_time >= self.end_time:
            raise ValueError("End time must be after start time")

        return self


class AvailabilityUpdate(BaseModel):

    start_time: time

    end_time: time

    slot_duration_minutes: int = Field(gt=0)

    is_available: bool

    @model_validator(mode="after")
    def validate_working_hours(self):

        if self.start_time >= self.end_time:
            raise ValueError("End time must be after start time")

        return self


class AvailabilityResponse(BaseModel):

    id: int

    doctor_id: int

    day_of_week: int

    start_time: time

    end_time: time

    slot_duration_minutes: int

    is_available: bool

    model_config = ConfigDict(from_attributes=True)