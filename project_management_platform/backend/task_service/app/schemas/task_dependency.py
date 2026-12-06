from pydantic import BaseModel, ConfigDict


class TaskDependencyCreate(BaseModel):
    depends_on_task_id: int


class TaskDependencyResponse(BaseModel):
    id: int
    task_id: int
    depends_on_task_id: int

    model_config = ConfigDict(from_attributes=True)