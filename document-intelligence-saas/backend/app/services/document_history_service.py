
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_processing_history import DocumentProcessingHistory
from app.models.workspace_member import WorkspaceMember


VALID_STATUSES = {
    "UPLOADED",
    "PROCESSING",
    "COMPLETED",
    "FAILED",
}


def add_processing_history(
    db: Session,
    document_id: int,
    status: str,
    error_details: str | None = None,
) -> DocumentProcessingHistory:
    if status not in VALID_STATUSES:
        raise ValueError("Invalid document processing status")

    history = DocumentProcessingHistory(
        document_id=document_id,
        status=status,
        error_details=error_details,
    )

    # The caller commits the history together with the status change.
    db.add(history)

    return history


def get_document_processing_history(
    db: Session,
    document_id: int,
    user_id: int,
) -> list[DocumentProcessingHistory]:
    authorized_document = (
        db.query(Document.id)
        .join(
            WorkspaceMember,
            WorkspaceMember.workspace_id == Document.workspace_id,
        )
        .filter(
            Document.id == document_id,
            WorkspaceMember.user_id == user_id,
        )
        .first()
    )

    if authorized_document is None:
        raise LookupError("Document not found")

    return (
        db.query(DocumentProcessingHistory)
        .filter(
            DocumentProcessingHistory.document_id == document_id
        )
        .order_by(
            DocumentProcessingHistory.created_at.asc(),
            DocumentProcessingHistory.id.asc(),
        )
        .all()
    )
