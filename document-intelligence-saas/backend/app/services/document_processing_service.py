
import logging
from pathlib import Path

from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.user import User
from app.services.document_history_service import add_processing_history
from app.services.email_service import send_email
from app.services.file_extractor import extract_text
from app.services.notification_service import create_notification

logger = logging.getLogger(__name__)

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150


def split_text(text: str) -> list[str]:
    """Split extracted text into overlapping chunks."""

    text = text.strip()

    if not text:
        return []

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end == len(text):
            break

        start = end - CHUNK_OVERLAP

    return chunks


def notify_document_owner(
    db: Session,
    document: Document,
    success: bool,
) -> None:
    """Send in-app and email notifications to the document owner."""

    try:
        user = (
            db.query(User)
            .filter(User.id == document.owner_id)
            .first()
        )

        if user is None:
            logger.warning(
                "Document owner not found for document %s",
                document.id,
            )
            return

        if success:
            title = "Document processing completed"
            message = (
                f"Processing completed for "
                f"'{document.original_filename}'."
            )
            notification_type = "DOCUMENT_COMPLETED"
            email_subject = "Document Processing Completed"

        else:
            title = "Document processing failed"
            message = (
                f"Processing failed for "
                f"'{document.original_filename}'. "
                f"Error: {document.error_details or 'Unknown error'}"
            )
            notification_type = "DOCUMENT_FAILED"
            email_subject = "Document Processing Failed"

        create_notification(
            db=db,
            user_id=user.id,
            workspace_id=document.workspace_id,
            title=title,
            message=message,
            notification_type=notification_type,
        )

        # Email failure must not undo document processing.
        email_sent = send_email(
            to_email=user.email,
            subject=email_subject,
            body=message,
        )

        if not email_sent:
            logger.warning(
                "Email notification was not sent to %s",
                user.email,
            )

    except Exception:
        logger.exception(
            "Could not notify owner of document %s",
            document.id,
        )


def process_document(document_id: int) -> None:
    """Extract, chunk and process a document in the background."""

    db: Session = SessionLocal()

    try:
        document = (
            db.query(Document)
            .filter(Document.id == document_id)
            .first()
        )

        if document is None:
            logger.warning(
                "Document %s was not found",
                document_id,
            )
            return

        # Record PROCESSING status.
        document.processing_status = "PROCESSING"
        document.error_details = None

        add_processing_history(
            db=db,
            document_id=document.id,
            status="PROCESSING",
        )

        db.commit()

        file_path = Path(document.storage_path)

        if not file_path.is_file():
            raise FileNotFoundError(
                "Stored document file not found"
            )

        extracted_text = extract_text(
            file_content=file_path.read_bytes(),
            file_type=document.file_type,
        )

        if not extracted_text.strip():
            raise ValueError(
                "No extractable text found in the document"
            )

        chunks = split_text(extracted_text)

        if not chunks:
            raise ValueError(
                "No document chunks could be generated"
            )

        # Replace existing chunks on a retry.
        db.query(DocumentChunk).filter(
            DocumentChunk.document_id == document_id
        ).delete(synchronize_session=False)

        for index, content in enumerate(chunks):
            db.add(
                DocumentChunk(
                    document_id=document.id,
                    chunk_index=index,
                    content=content,
                )
            )

        # Record COMPLETED status in the same transaction.
        document.extracted_text = extracted_text
        document.processing_status = "COMPLETED"
        document.error_details = None

        add_processing_history(
            db=db,
            document_id=document.id,
            status="COMPLETED",
        )

        db.commit()
        db.refresh(document)

        notify_document_owner(
            db=db,
            document=document,
            success=True,
        )

    except Exception as exc:
        db.rollback()

        logger.exception(
            "Document processing failed: %s",
            document_id,
        )

        try:
            document = (
                db.query(Document)
                .filter(Document.id == document_id)
                .first()
            )

            if document is not None:
                # Record failure and its error details.
                document.processing_status = "FAILED"
                document.error_details = str(exc)[:2000]

                add_processing_history(
                    db=db,
                    document_id=document.id,
                    status="FAILED",
                    error_details=document.error_details,
                )

                db.commit()
                db.refresh(document)

                notify_document_owner(
                    db=db,
                    document=document,
                    success=False,
                )

        except Exception:
            db.rollback()

            logger.exception(
                "Could not save processing failure for %s",
                document_id,
            )

    finally:
        db.close()
