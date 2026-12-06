from pydantic import BaseModel
from typing import Optional



class CourseCreate(BaseModel):
    organization_id: int
    title: str
    description: Optional[str] = None
    instructor: Optional[str] = None
    duration: Optional[str] = None
    price: float
    image_url: Optional[str] = None



class CourseUpdate(BaseModel):
    organization_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    instructor: Optional[str] = None
    duration: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None



class CourseResponse(BaseModel):
    id: int
    organization_id: int
    title: str
    description: Optional[str] = None
    instructor: Optional[str] = None
    duration: Optional[str] = None
    price: float
    image_url: Optional[str] = None

    class Config:
        from_attributes = True