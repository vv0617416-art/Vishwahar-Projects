from pydantic import BaseModel


class ProjectCreate(BaseModel):
    title: str
    description: str
    budget_min: float
    budget_max: float
    deadline: str


class ProjectUpdate(BaseModel):
    title: str
    description: str
    budget_min: float
    budget_max: float
    deadline: str