from pydantic import BaseModel


class FreelancerProfileCreate(BaseModel):
    bio: str
    hourly_rate: int


class FreelancerProfileResponse(BaseModel):
    id: int
    user_id: int
    bio: str
    hourly_rate: int

    class Config:
        from_attributes = True


class SkillCreate(BaseModel):
    name: str


class PortfolioCreate(BaseModel):
    title: str
    description: str
    image_url: str
    project_url: str