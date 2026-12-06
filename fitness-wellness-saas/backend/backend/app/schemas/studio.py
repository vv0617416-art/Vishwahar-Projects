from pydantic import BaseModel


class StudioCreate(BaseModel):
    name: str
    email: str
    phone: str | None = None
    address: str | None = None
    subscription_plan: str | None = None
    image_url: str | None = None


class StudioResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str | None
    address: str | None
    subscription_plan: str | None
    image_url: str | None
    created_at: object

    class Config:
        from_attributes = True