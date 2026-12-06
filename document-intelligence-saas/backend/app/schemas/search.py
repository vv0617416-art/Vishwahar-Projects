from datetime import datetime

from pydantic import BaseModel


class SearchResult(BaseModel):
    document_id: int
    title: str
    original_filename: str
    file_type: str
    processing_status: str
    uploaded_at: datetime
    snippet: str
    collection_ids: list[int]