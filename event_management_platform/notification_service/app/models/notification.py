import enum

from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    Enum
)

from app.core.database import Base


class NotificationType(str, enum.Enum):
    BookingConfirmed = "BookingConfirmed"
    BookingCancelled = "BookingCancelled"


class NotificationStatus(str, enum.Enum):
    Pending = "Pending"
    Sent = "Sent"
    Failed = "Failed"


class Notification(Base):

    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False, index=True)

    booking_id = Column(Integer, nullable=False, index=True)

    recipient_email = Column(String(255), nullable=False)

    subject = Column(String(255), nullable=False)

    message = Column(Text, nullable=False)

    notification_type = Column(
        Enum(NotificationType),
        nullable=False
    )

    status = Column(
        Enum(NotificationStatus),
        default=NotificationStatus.Pending,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )