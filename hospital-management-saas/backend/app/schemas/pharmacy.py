from pydantic import BaseModel


class PharmacyCreate(BaseModel):
    hospital_id: int
    medicine_name: str
    manufacturer: str
    price: int
    stock: int


class PharmacyUpdate(BaseModel):
    medicine_name: str
    manufacturer: str
    price: int
    stock: int


class PharmacyResponse(BaseModel):
    id: int
    hospital_id: int
    medicine_name: str
    manufacturer: str
    price: int
    stock: int

    class Config:
        from_attributes = True