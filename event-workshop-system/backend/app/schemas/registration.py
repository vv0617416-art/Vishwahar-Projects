from typing import Optional

from pydantic import BaseModel

from app.models.registration import RegistrationStatus


class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    workshop_id: int
    status: RegistrationStatus

    model_config = {
        "from_attributes": True,
    }


class RegistrationUpdate(BaseModel):
    status: Optional[RegistrationStatus] = None