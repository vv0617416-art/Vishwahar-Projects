from pydantic import BaseModel


class MenuCategoryCreate(BaseModel):
    branch_id: int
    name: str


class MenuItemCreate(BaseModel):
    category_id: int
    name: str
    description: str
    price: float
    image_url: str = ""