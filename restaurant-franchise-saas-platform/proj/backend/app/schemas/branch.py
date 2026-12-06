from pydantic import BaseModel


class BranchCreate(BaseModel):
    branch_name: str
    address: str
    phone: str