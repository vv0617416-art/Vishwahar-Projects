from pydantic import BaseModel

class FranchiseCreate(BaseModel):
    franchise_name: str
    subscription_plan: str

class FranchiseResponse(BaseModel):
    id: int
    franchise_name: str
    subscription_plan: str

    class Config:
        from_attributes = True