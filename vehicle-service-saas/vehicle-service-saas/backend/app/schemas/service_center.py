from pydantic import BaseModel


class ServiceCenterCreate(BaseModel):
    name: str
    address: str
    phone: str


class ServiceCenterUpdate(BaseModel):
    name: str
    address: str
    phone: str


class ServiceCenterResponse(BaseModel):
    id: int
    name: str
    address: str
    phone: str

    class Config:
        from_attributes = True