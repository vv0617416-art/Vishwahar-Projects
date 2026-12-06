
from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class VendorVerificationRequest(BaseModel):
    verification_status: Literal["verified", "rejected"]


class VendorResponse(BaseModel):
    id: int
    user_id: int
    company_name: str
    contact_name: str
    email: str | None = None
    phone: str | None = None
    tax_id: str | None = None
    verification_status: str
    created_at: datetime

    model_config = {"from_attributes": True}
