from pydantic import BaseModel, Field


class ReworkOrderCreate(BaseModel):
    reason: str = Field(min_length=1)
    quantity: int = Field(gt=0)