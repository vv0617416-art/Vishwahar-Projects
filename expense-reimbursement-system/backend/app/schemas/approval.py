from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ApprovalReject(BaseModel):
    rejection_reason: str


class ApprovalResponse(BaseModel):
    id: int
    expense_id: int
    approved_by: int | None
    status: str
    rejection_reason: str | None
    approved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)