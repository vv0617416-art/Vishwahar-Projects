from pydantic import BaseModel

class PropertyCreate(BaseModel):
    title: str
    location: str
    price: int


class PropertyOut(BaseModel):
    id: int
    title: str
    location: str
    price: int

    class Config:
        orm_mode = True