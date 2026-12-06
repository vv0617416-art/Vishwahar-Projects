
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr


class WorkspaceInvitationCreate(BaseModel):
    email: EmailStr
    role: Literal["member"] = "member"


class WorkspaceInvitationAccept(BaseModel):
    token: str


class WorkspaceInvitationResponse(BaseModel):
    id: int
    workspace_id: int
    email: EmailStr
    role: str
    expires_at: datetime
    accepted_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}
