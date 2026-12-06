from pydantic import BaseModel


class DepartmentCreate(BaseModel):
    hospital_id: int
    department_name: str


class DepartmentUpdate(BaseModel):
    department_name: str


class DepartmentResponse(BaseModel):
    id: int
    hospital_id: int
    department_name: str

    class Config:
        from_attributes = True