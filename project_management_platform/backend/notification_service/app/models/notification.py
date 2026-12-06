from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean
from sqlalchemy.sql import func

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    recipient_id = Column(Integer, nullable=False, index=True)

    title = Column(String(255), nullable=False)

    message = Column(Text, nullable=False)

    notification_type = Column(
        String(50),
        default="General",
        nullable=False
    )

    status = Column(
        String(50),
        default="Unread",
        nullable=False
    )

    email_status = Column(
        String(50),
        default="Pending",
        nullable=False
    )

    is_read = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    sent_at = Column(DateTime(timezone=True), nullable=True)