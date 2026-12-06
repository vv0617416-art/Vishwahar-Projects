from pydantic import BaseModel, EmailStr


class MechanicCreate(BaseModel):
    user_id: int
    service_center_id: int
    full_name: str
    email: EmailStr
    phone: str
    specialization: str
    experience: int
    status: str


class MechanicUpdate(BaseModel):
    user_id: int
    service_center_id: int
    full_name: str
    email: EmailStr
    phone: str
    specialization: str
    experience: int
    status: str


class MechanicResponse(BaseModel):
    id: int
    user_id: int
    service_center_id: int
    full_name: str
    email: str
    phone: str
    specialization: str
    experience: int
    status: str

    class Config:
        from_attributes = True