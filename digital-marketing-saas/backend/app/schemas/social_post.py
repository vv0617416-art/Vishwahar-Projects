from datetime import datetime

from pydantic import BaseModel




class SocialPostCreate(BaseModel):

    campaign_id: int

    social_account_id: int

    content: str

    media_url: str | None = None

    scheduled_at: datetime | None = None




class SocialPostUpdate(BaseModel):

    campaign_id: int

    social_account_id: int

    content: str

    media_url: str | None = None

    scheduled_at: datetime | None = None