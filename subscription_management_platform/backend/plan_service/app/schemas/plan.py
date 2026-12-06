from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class PlanCreate(BaseModel):

    name: str = Field(min_length=2, max_length=100)

    description: str | None = None

    price: float = Field(gt=0)

    duration: Literal["Monthly", "Yearly"]

    features: list[str]


class PlanUpdate(BaseModel):

    name: str | None = Field(default=None, min_length=2)

    description: str | None = None

    price: float | None = Field(default=None, gt=0)

    duration: Literal["Monthly", "Yearly"] | None = None

    features: list[str] | None = None


class PlanResponse(BaseModel):

    id: int

    name: str

    description: str | None

    price: float

    duration: str

    features: list[str]

    is_active: bool

    model_config = ConfigDict(from_attributes=True)