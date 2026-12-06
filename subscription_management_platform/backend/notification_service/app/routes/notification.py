
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.notification import Notification
from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


# --------------------------------
# Create Notification
# --------------------------------

@router.post("/", response_model=NotificationResponse)
def create_notification(
    notification_data: NotificationCreate,
    db: Session = Depends(get_db)
):

    if notification_data.recipient_role not in ["Customer", "Admin"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid recipient role"
        )

    if (
        notification_data.recipient_role == "Customer"
        and notification_data.customer_id is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Customer ID is required"
        )

    if (
        notification_data.recipient_role == "Admin"
        and notification_data.customer_id is not None
    ):
        raise HTTPException(
            status_code=400,
            detail="Admin notification should not have a customer ID"
        )

    notification = Notification(
        customer_id=notification_data.customer_id,
        recipient_role=notification_data.recipient_role,
        title=notification_data.title,
        message=notification_data.message,
        notification_type=notification_data.notification_type
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return notification


# --------------------------------
# Get Admin Notifications
# IMPORTANT: Keep this before /{customer_id}
# --------------------------------

@router.get(
    "/admin",
    response_model=list[NotificationResponse]
)
def get_admin_notifications(
    db: Session = Depends(get_db)
):

    notifications = (
        db.query(Notification)
        .filter(
            Notification.recipient_role == "Admin"
        )
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


# --------------------------------
# Get Customer Notifications
# --------------------------------

@router.get(
    "/{customer_id}",
    response_model=list[NotificationResponse]
)
def get_customer_notifications(
    customer_id: int,
    db: Session = Depends(get_db)
):

    notifications = (
        db.query(Notification)
        .filter(
            Notification.customer_id == customer_id,
            Notification.recipient_role == "Customer"
        )
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


# --------------------------------
# Mark Notification As Read
# --------------------------------

@router.patch("/{notification_id}/read")
def mark_notification_as_read(
    notification_id: int,
    db: Session = Depends(get_db)
):

    notification = db.query(Notification).filter(
        Notification.id == notification_id
    ).first()

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return {
        "message": "Notification marked as read",
        "notification_id": notification.id,
        "is_read": notification.is_read
    }
