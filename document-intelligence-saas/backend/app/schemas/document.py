
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DocumentUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=1,
        max_length=255,
    )
    tags: str | None = Field(
        default=None,
        max_length=2000,
    )


class DocumentResponse(BaseModel):
    id: int
    workspace_id: int
    owner_id: int
    title: str
    original_filename: str
    file_type: str
    file_size: int
    processing_status: str
    error_details: str | None
    tags: str | None
    uploaded_at: datetime
    updated_at: datetime
    archived_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class DocumentDetailResponse(DocumentResponse):
    extracted_text: str | None


class DocumentPageResponse(BaseModel):
    items: list[DocumentResponse]
    page: int
    limit: int
    total: int
