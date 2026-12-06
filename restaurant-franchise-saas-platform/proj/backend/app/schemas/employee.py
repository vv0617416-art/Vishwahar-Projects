from pydantic import BaseModel

class EmployeeCreate(BaseModel):
    user_id: int
    branch_id: int
    designation: str
    salary: float