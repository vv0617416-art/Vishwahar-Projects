from pydantic import BaseModel, Field


class InspectionResultInput(BaseModel):
    parameter_id: int
    actual_value: float
    remarks: str | None = None


class QualityInspectionCreate(BaseModel):
    inspection_type: str
    remarks: str | None = None
    results: list[InspectionResultInput] = Field(min_length=1)