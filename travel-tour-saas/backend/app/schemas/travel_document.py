from pydantic import BaseModel


class TravelDocumentResponse(BaseModel):
    id: int
    booking_id: int
    document_type: str
    file_url: str

    class Config:
        from_attributes = True