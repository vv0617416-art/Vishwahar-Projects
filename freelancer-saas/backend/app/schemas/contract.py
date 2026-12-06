from pydantic import BaseModel


class ContractCreate(BaseModel):
    proposal_id: int
    start_date: str
    end_date: str