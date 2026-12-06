
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False, index=True)

    recipient_email = Column(String(255), nullable=False)

    subject = Column(String(255), nullable=False)

    message = Column(Text, nullable=False)

    notification_type = Column(String(50), nullable=False)

    status = Column(String(50), default="Pending", nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
