from datetime import datetime

from pydantic import BaseModel, Field




class ReviewCreate(BaseModel):


    booking_id: int

    rating: int = Field(
        ...,
        ge=1,
        le=5
    )

    comment: str | None = None




class ReviewResponse(BaseModel):

    id: int
    customer_id: int
    tour_package_id: int
    rating: int
    comment: str | None
    created_at: datetime

    class Config:
        from_attributes = True