
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationResponse,
    NotificationReadUpdate,
)


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


def apply_notification_access(query, current_user):
    """Limit notifications to the user's organization."""
    if current_user.organization_id is not None:
        query = query.filter(
            Notification.organization_id == current_user.organization_id
        )

    return query


@router.get("/", response_model=list[NotificationResponse])
def list_notifications(
    organization_id: int | None = Query(default=None, gt=0),
    unread_only: bool = False,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Notification)
    query = apply_notification_access(query, current_user)

    # Non-admin users cannot request another organization.
    if organization_id is not None:
        if (
            current_user.organization_id is not None
            and organization_id != current_user.organization_id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot access another organization's notifications",
            )

        query = query.filter(
            Notification.organization_id == organization_id
        )

    if unread_only:
        query = query.filter(Notification.is_read.is_(False))

    return (
        query.order_by(Notification.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{notification_id}", response_model=NotificationResponse)
def get_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Notification).filter(
        Notification.id == notification_id
    )
    query = apply_notification_access(query, current_user)

    notification = query.first()

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    return notification


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
)
def mark_notification_as_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Notification).filter(
        Notification.id == notification_id
    )
    query = apply_notification_access(query, current_user)

    notification = query.first()

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    if not notification.is_read:
        notification.is_read = True
        notification.read_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(notification)

    return notification


@router.patch(
    "/{notification_id}/status",
    response_model=NotificationResponse,
)
def update_notification_status(
    notification_id: int,
    update_data: NotificationReadUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Notification).filter(
        Notification.id == notification_id
    )
    query = apply_notification_access(query, current_user)

    notification = query.first()

    if notification is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    notification.is_read = update_data.is_read
    notification.read_at = (
        datetime.now(timezone.utc)
        if update_data.is_read
        else None
    )

    db.commit()
    db.refresh(notification)

    return notification
