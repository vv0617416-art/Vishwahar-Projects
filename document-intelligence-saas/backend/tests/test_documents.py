
from io import BytesIO

import pytest
from docx import Document as DocxDocument

from app.models.audit_log import AuditLog
from app.models.document import Document
from app.models.user import User
from app.services.document_processing_service import split_text
from app.services.document_service import retry_document_processing
from app.services.file_extractor import extract_text


def test_invalid_file_type_is_rejected(client, seeded):
    response = client.post(
        "/documents/upload",
        params={"workspace_id": seeded["workspace"].id},
        files={
            "file": (
                "malware.exe",
                b"test content",
                "application/octet-stream",
            )
        },
    )

    assert response.status_code == 400


def test_oversized_upload_is_rejected(client, seeded):
    large_content = b"x" * (10 * 1024 * 1024 + 1)

    response = client.post(
        "/documents/upload",
        params={"workspace_id": seeded["workspace"].id},
        files={
            "file": (
                "large.txt",
                large_content,
                "text/plain",
            )
        },
    )

    assert response.status_code == 400


def test_txt_extraction():
    content = b"Annual leave is 20 days."

    result = extract_text(content, "txt")

    assert result == "Annual leave is 20 days."


def test_docx_extraction():
    document = DocxDocument()
    document.add_paragraph("Company leave policy.")

    buffer = BytesIO()
    document.save(buffer)

    result = extract_text(buffer.getvalue(), "docx")

    assert "Company leave policy." in result


def test_split_text_creates_overlapping_chunks():
    text = "A" * 2200

    chunks = split_text(text)

    assert len(chunks) == 3
    assert chunks[0][-150:] == chunks[1][:150]
    assert chunks[1][-150:] == chunks[2][:150]


def test_retry_only_allows_failed_documents(
    db_session,
    seeded,
):
    document = Document(
        workspace_id=seeded["workspace"].id,
        owner_id=seeded["user"].id,
        title="Failed document",
        original_filename="failed.txt",
        file_type="txt",
        file_size=10,
        storage_path="storage/documents/failed.txt",
        processing_status="FAILED",
    )

    db_session.add(document)
    db_session.commit()
    db_session.refresh(document)

    retried = retry_document_processing(
        db=db_session,
        document_id=document.id,
        workspace_id=seeded["workspace"].id,
    )

    assert retried.processing_status == "UPLOADED"

    with pytest.raises(ValueError):
        retry_document_processing(
            db=db_session,
            document_id=document.id,
            workspace_id=seeded["workspace"].id,
        )


def test_document_deletion_creates_audit_log(
    client,
    db_session,
    seeded,
    tmp_path,
    monkeypatch,
):
    from app.services import document_service

    file_path = tmp_path / "delete-me.txt"
    file_path.write_text("Temporary test document")

    monkeypatch.setattr(
        document_service,
        "STORAGE_DIR",
        tmp_path,
    )

    document = Document(
        workspace_id=seeded["workspace"].id,
        owner_id=seeded["user"].id,
        title="Delete me",
        original_filename="delete-me.txt",
        file_type="txt",
        file_size=file_path.stat().st_size,
        storage_path=str(file_path),
        processing_status="COMPLETED",
        extracted_text="Temporary test document",
    )

    db_session.add(document)
    db_session.commit()
    db_session.refresh(document)

    document_id = document.id

    response = client.delete(
        f"/documents/{document_id}"
    )

    assert response.status_code == 204
    assert not file_path.exists()

    log = (
        db_session.query(AuditLog)
        .filter(
            AuditLog.action == "DOCUMENT_DELETED",
            AuditLog.entity_id == document_id,
        )
        .first()
    )

    assert log is not None
    assert log.user_id == seeded["user"].id
