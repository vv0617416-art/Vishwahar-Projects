from pydantic import BaseModel, Field, ConfigDict
from typing import Optional


class DoctorCreate(BaseModel):

    user_id: int = Field(gt=0)

    full_name: str = Field(min_length=3, max_length=100)

    specialization: str = Field(min_length=2, max_length=100)

    qualification: str = Field(min_length=2, max_length=150)

    experience_years: int = Field(ge=0)

    consultation_fee: float = Field(gt=0)

    about: Optional[str] = None


class DoctorUpdate(BaseModel):

    full_name: Optional[str] = Field(default=None, min_length=3, max_length=100)

    specialization: Optional[str] = Field(default=None, min_length=2, max_length=100)

    qualification: Optional[str] = Field(default=None, min_length=2, max_length=150)

    experience_years: Optional[int] = Field(default=None, ge=0)

    consultation_fee: Optional[float] = Field(default=None, gt=0)

    about: Optional[str] = None


class DoctorStatusUpdate(BaseModel):

    is_active: bool


class DoctorResponse(BaseModel):

    id: int

    user_id: int

    full_name: str

    specialization: str

    qualification: str

    experience_years: int

    consultation_fee: float

    about: Optional[str]

    is_active: bool

    model_config = ConfigDict(from_attributes=True)