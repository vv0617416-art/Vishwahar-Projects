from pydantic import BaseModel, Field


class ProfileUpdate(BaseModel):
    skills: list[str] = Field(default_factory=list)
    experience_years: float = Field(default=0, ge=0)
    resume_reference: str | None = Field(default=None, max_length=500)


class ProfileResponse(ProfileUpdate):
    id: int
    candidate_id: int

    model_config = {"from_attributes": True}