from pydantic import BaseModel, ConfigDict, Field


class QualityParameterCreate(BaseModel):
    product_id: int
    parameter_name: str
    minimum_value: float
    maximum_value: float
    unit: str
    is_required: bool = True


class QualityParameterResponse(BaseModel):
    id: int
    product_id: int
    parameter_name: str
    minimum_value: float
    maximum_value: float
    unit: str
    is_required: bool

    model_config = ConfigDict(from_attributes=True)