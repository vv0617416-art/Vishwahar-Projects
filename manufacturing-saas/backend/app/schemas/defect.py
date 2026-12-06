from pydantic import BaseModel, Field


class DefectCreate(BaseModel):
    defect_type: str = Field(min_length=1, max_length=100)
    description: str | None = None
    quantity: int = Field(gt=0)
    severity: str = Field(min_length=1, max_length=50)