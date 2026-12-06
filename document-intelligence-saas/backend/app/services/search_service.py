from datetime import datetime

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.collection_document import CollectionDocument
from app.models.document import Document
from app.models.document_collection import DocumentCollection
from app.models.document_chunk import DocumentChunk
from app.models.workspace_member import WorkspaceMember


def search_documents(
    db: Session,
    user_id: int,
    query: str,
    workspace_id: int | None = None,
    document_id: int | None = None,
    collection_id: int | None = None,
    owner_id: int | None = None,
    uploaded_from: datetime | None = None,
    uploaded_to: datetime | None = None,
    page: int = 1,
    limit: int = 10,
) -> list[dict]:
    query = query.strip()

    if not query:
        raise ValueError("Search query cannot be empty")

    base_query = (
        db.query(Document)
        .join(
            WorkspaceMember,
            WorkspaceMember.workspace_id == Document.workspace_id,
        )
        .filter(WorkspaceMember.user_id == user_id)
    )

    if workspace_id is not None:
        base_query = base_query.filter(
            Document.workspace_id == workspace_id
        )

    if document_id is not None:
        base_query = base_query.filter(Document.id == document_id)

    if owner_id is not None:
        base_query = base_query.filter(Document.owner_id == owner_id)

    if uploaded_from is not None:
        base_query = base_query.filter(
            Document.uploaded_at >= uploaded_from
        )

    if uploaded_to is not None:
        base_query = base_query.filter(
            Document.uploaded_at <= uploaded_to
        )

    if collection_id is not None:
        base_query = (
            base_query
            .join(
                CollectionDocument,
                CollectionDocument.document_id == Document.id,
            )
            .join(
                DocumentCollection,
                DocumentCollection.id
                == CollectionDocument.collection_id,
            )
            .filter(
                DocumentCollection.id == collection_id,
                DocumentCollection.workspace_id == Document.workspace_id,
            )
        )

    pattern = f"%{query}%"

    base_query = base_query.filter(
        Document.processing_status == "COMPLETED"
    ).filter(
        or_(
            Document.title.ilike(pattern),
            Document.original_filename.ilike(pattern),
            Document.extracted_text.ilike(pattern),
            db.query(DocumentChunk.id)
            .filter(
                DocumentChunk.document_id == Document.id,
                DocumentChunk.content.ilike(pattern),
            )
            .exists(),
        )
    )

    documents = (
        base_query
        .distinct()
        .order_by(Document.uploaded_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    results = []

    for document in documents:
        chunk = (
            db.query(DocumentChunk)
            .filter(
                DocumentChunk.document_id == document.id,
                DocumentChunk.content.ilike(pattern),
            )
            .first()
        )

        text = (
            chunk.content
            if chunk is not None
            else document.extracted_text or document.title
        )

        match_index = text.lower().find(query.lower())

        if match_index >= 0:
            start = max(0, match_index - 100)
            end = min(len(text), match_index + len(query) + 200)
            snippet = text[start:end]
        else:
            snippet = text[:300]

        collection_ids = [
            row.collection_id
            for row in db.query(CollectionDocument)
            .filter(CollectionDocument.document_id == document.id)
            .all()
        ]

        results.append({
            "document_id": document.id,
            "title": document.title,
            "original_filename": document.original_filename,
            "file_type": document.file_type,
            "processing_status": document.processing_status,
            "uploaded_at": document.uploaded_at,
            "snippet": snippet,
            "collection_ids": collection_ids,
        })

    return results