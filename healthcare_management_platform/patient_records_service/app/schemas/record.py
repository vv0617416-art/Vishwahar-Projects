
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict

from app.models.record import RecordType


class PatientRecordCreate(BaseModel):

    patient_id: int = Field(gt=0)

    appointment_id: Optional[int] = Field(
        default=None,
        gt=0
    )

    record_type: RecordType

    title: str = Field(
        min_length=3,
        max_length=200
    )

    description: str = Field(
        min_length=5
    )

    diagnosis: Optional[str] = None

    prescription: Optional[str] = None

    record_date: date


class PatientRecordUpdate(BaseModel):

    record_type: Optional[RecordType] = None

    title: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=200
    )

    description: Optional[str] = Field(
        default=None,
        min_length=5
    )

    diagnosis: Optional[str] = None

    prescription: Optional[str] = None

    record_date: Optional[date] = None


class PatientRecordResponse(BaseModel):

    id: int

    patient_id: int

    doctor_id: int

    appointment_id: Optional[int]

    record_type: RecordType

    title: str

    description: str

    diagnosis: Optional[str]

    prescription: Optional[str]

    record_date: date

    created_at: Optional[datetime]

    updated_at: Optional[datetime]

    model_config = ConfigDict(
        from_attributes=True
    )
