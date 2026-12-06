
import enum

from sqlalchemy import Column, Integer, String, Text, DateTime, Enum
from sqlalchemy.sql import func

from app.core.database import Base


class NotificationType(str, enum.Enum):
    APPOINTMENT_BOOKED = "Appointment Booked"
    APPOINTMENT_CONFIRMED = "Appointment Confirmed"
    APPOINTMENT_REJECTED = "Appointment Rejected"
    APPOINTMENT_CANCELLED = "Appointment Cancelled"
    MEDICAL_RECORD_CREATED = "Medical Record Created"
    GENERAL = "General"


class NotificationStatus(str, enum.Enum):
    PENDING = "Pending"
    SENT = "Sent"
    FAILED = "Failed"


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False, index=True)

    notification_type = Column(
        Enum(NotificationType, native_enum=False),
        nullable=False
    )

    title = Column(String(200), nullable=False)

    message = Column(Text, nullable=False)

    recipient_email = Column(String(255), nullable=True)

    status = Column(
        Enum(NotificationStatus, native_enum=False),
        default=NotificationStatus.PENDING,
        nullable=False
    )

    sent_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
