
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ChatSessionCreate(BaseModel):
    workspace_id: int = Field(gt=0)
    title: str = Field(
        default="New conversation",
        max_length=255,
    )


class ChatQuestion(BaseModel):
    question: str = Field(min_length=1, max_length=5000)
    document_ids: list[int] | None = None
    collection_id: int | None = Field(default=None, gt=0)


class ChatCitation(BaseModel):
    document_id: int
    document_title: str
    chunk_id: int
    page_number: int | None
    source_excerpt: str


class ChatAnswer(BaseModel):
    session_id: int
    question: str
    answer: str
    citations: list[ChatCitation]


class ChatMessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
