from pydantic import BaseModel, ConfigDict


class TravelerCreate(BaseModel):
    full_name: str
    age: int
    passport_number: str


class TravelerUpdate(BaseModel):
    full_name: str | None = None
    age: int | None = None
    passport_number: str | None = None
    document_url: str | None = None


# New Schema for Upload Document
class TravelerDocumentUpdate(BaseModel):
    document_url: str


class TravelerResponse(BaseModel):
    id: int
    booking_id: int
    full_name: str
    age: int
    passport_number: str
    document_url: str | None

    model_config = ConfigDict(from_attributes=True)