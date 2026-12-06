from pydantic import BaseModel

class ReviewCreate(BaseModel):
    project_id: int
    freelancer_id: int
    rating: float
    comment: str