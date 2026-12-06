from datetime import datetime

from pydantic import BaseModel


class PropertyImageResponse(BaseModel):
    id: int
    property_id: int
    image_url: str
    created_at: datetime

    class Config:
        from_attributes = True


class ImageUploadResponse(BaseModel):
    message: str
    image_url: str