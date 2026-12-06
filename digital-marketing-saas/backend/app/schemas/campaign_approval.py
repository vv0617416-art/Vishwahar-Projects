from pydantic import BaseModel


class ApprovalCreate(BaseModel):
    status: str
    comments: str | None = None