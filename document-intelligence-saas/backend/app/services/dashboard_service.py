
from datetime import date, datetime, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.workspace_member import WorkspaceMember


def get_dashboard_analytics(
    db: Session,
    user_id: int,
) -> dict:
    accessible_workspaces = (
        db.query(WorkspaceMember.workspace_id)
        .filter(WorkspaceMember.user_id == user_id)
        .subquery()
    )

    document_query = db.query(Document).filter(
        Document.workspace_id.in_(accessible_workspaces)
    )

    total_documents = document_query.count()

    processed_documents = document_query.filter(
        Document.processing_status == "COMPLETED"
    ).count()

    processing_failures = document_query.filter(
        Document.processing_status == "FAILED"
    ).count()

    active_workspaces = (
        db.query(func.count(func.distinct(WorkspaceMember.workspace_id)))
        .filter(WorkspaceMember.user_id == user_id)
        .scalar()
        or 0
    )

    # Upload trend for the last 30 days.
    today = datetime.utcnow().date()
    start_date = today - timedelta(days=29)

    upload_rows = (
        db.query(
            func.date(Document.uploaded_at).label("upload_date"),
            func.count(Document.id).label("upload_count"),
        )
        .filter(
            Document.workspace_id.in_(accessible_workspaces),
            Document.uploaded_at >= datetime.combine(
                start_date, datetime.min.time()
            ),
            Document.uploaded_at < datetime.combine(
                today + timedelta(days=1),
                datetime.min.time(),
            ),
        )
        .group_by(func.date(Document.uploaded_at))
        .all()
    )

    upload_counts = {
        str(row.upload_date): int(row.upload_count)
        for row in upload_rows
    }

    uploads_over_time = [
        {
            "date": (start_date + timedelta(days=offset)).isoformat(),
            "count": upload_counts.get(
                (start_date + timedelta(days=offset)).isoformat(),
                0,
            ),
        }
        for offset in range(30)
    ]

    # Processing status distribution from real database records.
    status_rows = (
        db.query(
            Document.processing_status,
            func.count(Document.id),
        )
        .filter(Document.workspace_id.in_(accessible_workspaces))
        .group_by(Document.processing_status)
        .all()
    )

    status_counts = {
        str(status): int(count)
        for status, count in status_rows
    }

    expected_statuses = [
        "UPLOADED",
        "PROCESSING",
        "COMPLETED",
        "FAILED",
    ]

    processing_status_distribution = [
        {
            "status": status,
            "count": status_counts.get(status, 0),
        }
        for status in expected_statuses
    ]

    # The five most recently uploaded accessible documents.
    recent_documents = (
        document_query
        .order_by(Document.uploaded_at.desc())
        .limit(5)
        .all()
    )

    recent_uploads = [
        {
            "id": document.id,
            "workspace_id": document.workspace_id,
            "title": document.title,
            "original_filename": document.original_filename,
            "file_type": document.file_type,
            "processing_status": document.processing_status,
            "uploaded_at": document.uploaded_at,
        }
        for document in recent_documents
    ]

    return {
        "total_documents": total_documents,
        "processed_documents": processed_documents,
        "processing_failures": processing_failures,
        "active_workspaces": active_workspaces,
        "uploads_over_time": uploads_over_time,
        "processing_status_distribution": (
            processing_status_distribution
        ),
        "recent_uploads": recent_uploads,
    }
