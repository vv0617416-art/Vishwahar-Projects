from pydantic import BaseModel


class DeliverableCreate(BaseModel):
    milestone_id: int
    file_url: str
    description: str