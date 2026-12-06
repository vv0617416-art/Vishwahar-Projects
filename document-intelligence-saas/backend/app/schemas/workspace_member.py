
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr


class WorkspaceMemberInvite(BaseModel):
    email: EmailStr
    role: Literal["owner", "member"] = "member"


class WorkspaceMemberRoleUpdate(BaseModel):
    role: Literal["owner", "member"]


class WorkspaceMemberResponse(BaseModel):
    id: int
    workspace_id: int
    user_id: int
    role: str
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)
