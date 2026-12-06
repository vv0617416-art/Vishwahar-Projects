from pydantic import BaseModel


class MilestoneCreate(BaseModel):
    contract_id: int
    title: str
    description: str
    amount: float
    due_date: str