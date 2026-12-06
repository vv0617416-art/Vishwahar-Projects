from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.schemas.notification import NotificationCreate


def create_notification(
    data: NotificationCreate,
    db: Session,
) -> Notification:
    notification = Notification(
        recipient_id=data.recipient_id,
        title=data.title.strip(),
        message=data.message,
        notification_type=data.notification_type,
        related_entity_type=data.related_entity_type,
        related_entity_id=data.related_entity_id,
    )

    try:
        db.add(notification)
        db.commit()
        db.refresh(notification)
        return notification

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create notification",
        )


def get_notifications(
    db: Session,
    recipient_id: int,
    page: int = 1,
    page_size: int = 10,
    unread_only: bool = False,
) -> dict:
    query = db.query(Notification).filter(
        Notification.recipient_id == recipient_id
    )

    if unread_only:
        query = query.filter(Notification.is_read.is_(False))

    total = query.count()

    notifications = (
        query.order_by(Notification.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": notifications,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def mark_notification_read(
    notification_id: int,
    recipient_id: int,
    db: Session,
) -> Notification:
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.recipient_id == recipient_id,
        )
        .first()
    )

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    if not notification.is_read:
        notification.is_read = True
        notification.read_at = datetime.now(timezone.utc)

        try:
            db.commit()
            db.refresh(notification)
        except Exception:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update notification",
            )

    return notification