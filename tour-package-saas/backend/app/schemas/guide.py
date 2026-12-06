from pydantic import BaseModel, ConfigDict


class TourGuideCreate(BaseModel):
    user_id: int
    specialization: str


class TourGuideUpdate(BaseModel):
    specialization: str | None = None


class TourGuideResponse(BaseModel):
    id: int
    user_id: int
    specialization: str
    guide_name: str | None = None

    model_config = ConfigDict(from_attributes=True)