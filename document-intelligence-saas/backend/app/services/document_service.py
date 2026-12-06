
import logging
import os
from datetime import datetime
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.services.document_history_service import add_processing_history

logger = logging.getLogger(__name__)

STORAGE_DIR = Path("storage/documents")
MAX_FILE_SIZE = 10 * 1024 * 1024
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def upload_document(
    db: Session,
    workspace_id: int,
    owner_id: int,
    file: UploadFile,
) -> Document:
    """Validate, store, and register an uploaded document."""

    original_filename = os.path.basename(file.filename or "")
    extension = Path(original_filename).suffix.lower()

    if not original_filename:
        raise ValueError("Filename is required")

    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError(
            "Only PDF, DOCX, and TXT files are supported"
        )

    file_content = file.file.read(MAX_FILE_SIZE + 1)

    if not file_content:
        raise ValueError("Uploaded file is empty")

    if len(file_content) > MAX_FILE_SIZE:
        raise ValueError("File size must not exceed 10 MB")

    STORAGE_DIR.mkdir(parents=True, exist_ok=True)

    storage_path = STORAGE_DIR / f"{uuid4().hex}{extension}"

    document = Document(
        workspace_id=workspace_id,
        owner_id=owner_id,
        title=Path(original_filename).stem,
        original_filename=original_filename,
        file_type=extension.lstrip("."),
        file_size=len(file_content),
        storage_path=str(storage_path),
        processing_status="UPLOADED",
    )

    try:
        with storage_path.open("xb") as stored_file:
            stored_file.write(file_content)

        db.add(document)
        db.flush()

        # Record the initial status in the processing history.
        add_processing_history(
            db=db,
            document_id=document.id,
            status="UPLOADED",
        )

        # Save document and history in the same transaction.
        db.commit()
        db.refresh(document)

        return document

    except Exception:
        db.rollback()

        try:
            storage_path.unlink(missing_ok=True)
        except OSError:
            logger.exception(
                "Could not remove incomplete upload: %s",
                storage_path,
            )

        raise


def get_manageable_document(
    db: Session,
    document_id: int,
    actor: User,
) -> Document:
    """Find a document and verify management permissions."""

    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise LookupError("Document not found")

    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == document.workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    membership = (
        db.query(WorkspaceMember)
        .filter(
            WorkspaceMember.workspace_id == document.workspace_id,
            WorkspaceMember.user_id == actor.id,
        )
        .first()
    )

    if actor.role != "admin" and membership is None:
        raise LookupError("Document not found")

    if actor.role != "admin":
        if actor.id not in {document.owner_id, workspace.owner_id}:
            raise PermissionError(
                "You do not have permission to manage this document"
            )

    return document


def list_workspace_documents(
    db: Session,
    workspace_id: int,
    page: int = 1,
    limit: int = 10,
    search: str | None = None,
    file_type: str | None = None,
    processing_status: str | None = None,
    owner_id: int | None = None,
    uploaded_from: datetime | None = None,
    uploaded_to: datetime | None = None,
    include_archived: bool = False,
) -> tuple[list[Document], int]:
    """Return filtered and paginated documents for a workspace."""

    query = db.query(Document).filter(
        Document.workspace_id == workspace_id
    )

    if not include_archived:
        query = query.filter(
            Document.archived_at.is_(None)
        )

    if search and search.strip():
        pattern = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Document.title.ilike(pattern),
                Document.original_filename.ilike(pattern),
                Document.extracted_text.ilike(pattern),
            )
        )

    if file_type:
        query = query.filter(
            Document.file_type == file_type.lower().lstrip(".")
        )

    if processing_status:
        query = query.filter(
            Document.processing_status == processing_status.upper()
        )

    if owner_id is not None:
        query = query.filter(
            Document.owner_id == owner_id
        )

    if uploaded_from is not None:
        query = query.filter(
            Document.uploaded_at >= uploaded_from
        )

    if uploaded_to is not None:
        query = query.filter(
            Document.uploaded_at <= uploaded_to
        )

    total = query.count()

    documents = (
        query
        .order_by(Document.uploaded_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return documents, total


def update_document_metadata(
    db: Session,
    document_id: int,
    actor: User,
    title: str | None = None,
    tags: str | None = None,
    update_tags: bool = False,
) -> Document:
    """Update document title and/or tags."""

    document = get_manageable_document(
        db=db,
        document_id=document_id,
        actor=actor,
    )

    if document.archived_at is not None:
        raise ValueError("Archived documents cannot be updated")

    if title is not None:
        title = title.strip()

        if not title:
            raise ValueError("Document title cannot be empty")

        document.title = title

    if update_tags:
        document.tags = tags

    try:
        db.commit()
        db.refresh(document)
        return document

    except Exception:
        db.rollback()
        raise


def archive_document(
    db: Session,
    document_id: int,
    actor: User,
) -> Document:
    """Archive a document without permanently deleting its file."""

    document = get_manageable_document(
        db=db,
        document_id=document_id,
        actor=actor,
    )

    if document.archived_at is not None:
        raise ValueError("Document is already archived")

    document.archived_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(document)
        return document

    except Exception:
        db.rollback()
        raise


def retry_document_processing(
    db: Session,
    document_id: int,
    workspace_id: int,
) -> Document:
    """Reset a failed document and record the retry status."""

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.workspace_id == workspace_id,
        )
        .first()
    )

    if document is None:
        raise LookupError("Document not found")

    if document.archived_at is not None:
        raise ValueError("Archived documents cannot be retried")

    if document.processing_status != "FAILED":
        raise ValueError(
            "Only failed documents can be retried"
        )

    document.processing_status = "UPLOADED"
    document.error_details = None

    try:
        # Record the retry status in the same transaction.
        add_processing_history(
            db=db,
            document_id=document.id,
            status="UPLOADED",
        )

        db.commit()
        db.refresh(document)

        return document

    except Exception:
        db.rollback()
        raise


def delete_document(
    db: Session,
    document_id: int,
    workspace_id: int,
) -> None:
    """Delete a document record, chunks, and stored file."""

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.workspace_id == workspace_id,
        )
        .first()
    )

    if document is None:
        raise LookupError("Document not found")

    storage_path = Path(document.storage_path)

    try:
        db.query(DocumentChunk).filter(
            DocumentChunk.document_id == document_id
        ).delete(synchronize_session=False)

        db.delete(document)
        db.commit()

    except Exception:
        db.rollback()
        raise

    try:
        storage_path.unlink(missing_ok=True)
    except OSError:
        logger.exception(
            "Document record was deleted, but stored file cleanup failed: %s",
            storage_path,
        )
