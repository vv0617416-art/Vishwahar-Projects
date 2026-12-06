from pydantic import BaseModel
from datetime import datetime


class CertificateCreate(BaseModel):
    student_id: int
    course_id: int


class CertificateResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    certificate_number: str
    issued_at: datetime

    class Config:
        from_attributes = True