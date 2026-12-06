from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


def create_audit_log(
    db: Session,
    user_id: int | None,
    workspace_id: int | None,
    action: str,
    entity_type: str,
    entity_id: int | None = None,
    details: str | None = None,
) -> AuditLog:
    """Create an audit log entry."""

    audit_log = AuditLog(
        user_id=user_id,
        workspace_id=workspace_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details,
    )

    try:
        db.add(audit_log)
        db.commit()
        db.refresh(audit_log)
        return audit_log

    except Exception:
        db.rollback()
        raise