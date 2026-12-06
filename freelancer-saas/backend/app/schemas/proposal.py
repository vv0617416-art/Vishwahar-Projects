from pydantic import BaseModel


class ProposalCreate(BaseModel):
    project_id: int
    bid_amount: float
    estimated_days: int
    cover_letter: str