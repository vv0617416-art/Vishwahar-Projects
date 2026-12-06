from pydantic import BaseModel

class StylistCreate(BaseModel):
    user_id: int
    specialization: str
    bio: str