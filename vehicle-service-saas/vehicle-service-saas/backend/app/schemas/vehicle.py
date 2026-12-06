from pydantic import BaseModel


class VehicleCreate(BaseModel):
    customer_id: int
    vehicle_number: str
    manufacturer: str
    model: str
    year: int
    mileage: int


class VehicleUpdate(BaseModel):
    customer_id: int
    vehicle_number: str
    manufacturer: str
    model: str
    year: int
    mileage: int


class VehicleResponse(BaseModel):
    id: int
    customer_id: int
    vehicle_number: str
    manufacturer: str
    model: str
    year: int
    mileage: int

    class Config:
        from_attributes = True