
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DocumentProcessingHistoryResponse(BaseModel):
    id: int
    document_id: int
    status: str
    error_details: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
