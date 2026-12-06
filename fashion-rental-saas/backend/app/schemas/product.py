from pydantic import BaseModel

class ProductCreate(BaseModel):
    name: str
    category: str
    description: str
    rental_price: float
    quantity_available: int
    image_url: str

class ProductResponse(ProductCreate):
    id: int

    class Config:
        from_attributes = True