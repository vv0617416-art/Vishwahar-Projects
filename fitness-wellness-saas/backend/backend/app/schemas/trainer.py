from pydantic import BaseModel


class TrainerCreate(BaseModel):
    user_id: int
    specialization: str
    experience: int
    profile_image_url: str | None = None


class TrainerResponse(BaseModel):
    id: int
    user_id: int
    studio_id: int
    specialization: str
    experience: int
    profile_image_url: str | None = None

    class Config:
        from_attributes = True