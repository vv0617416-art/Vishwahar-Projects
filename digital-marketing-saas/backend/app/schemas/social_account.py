from pydantic import BaseModel


class SocialAccountCreate(BaseModel):
    platform: str
    account_name: str
    account_id: str
    access_token: str