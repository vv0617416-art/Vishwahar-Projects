from pydantic import BaseModel, Field
from typing import Optional


class AddressCreate(BaseModel):

    address_line: str

    city: str

    state: str

    country: str

    postal_code: str

    is_default: bool = False


class AddressUpdate(BaseModel):

    address_line: Optional[str] = None

    city: Optional[str] = None

    state: Optional[str] = None

    country: Optional[str] = None

    postal_code: Optional[str] = None

    is_default: Optional[bool] = None


class AddressResponse(BaseModel):

    id: int

    profile_id: int

    address_line: str

    city: str

    state: str

    country: str

    postal_code: str

    is_default: bool

    class Config:
        from_attributes = True