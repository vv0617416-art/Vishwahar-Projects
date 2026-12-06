from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field



class ClaimCreate(BaseModel):
    policy_id: int
    claim_reason: str
    claim_amount: Decimal = Field(gt=0)




class ClaimReviewRequest(BaseModel):
    status: str




class ClaimResponse(BaseModel):
    id: int
    policy_id: int
    customer_id: int
    claim_reason: str
    claim_amount: Decimal
    status: str
    submitted_at: datetime

    class Config:
        from_attributes = True