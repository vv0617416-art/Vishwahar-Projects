from datetime import datetime

from pydantic import BaseModel



class RentalApplicationCreate(BaseModel):
    property_id: int


class ApplicationStatusUpdate(BaseModel):
    application_status: str



class RentalApplicationResponse(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    application_status: str
    submitted_at: datetime

    class Config:
        from_attributes = True