from pydantic import BaseModel
from datetime import date

class CampaignCreate(BaseModel):

    client_id: int

    marketing_manager_id: int | None = None

    name: str

    description: str | None = None

    budget: float

    start_date: date

    end_date: date




class CampaignUpdate(BaseModel):

    client_id: int

    marketing_manager_id: int | None = None

    name: str

    description: str | None = None

    budget: float

    start_date: date

    end_date: date

    status: str