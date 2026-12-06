
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(Integer, nullable=True, index=True)

    recipient_role = Column(
        String(50),
        nullable=False,
        default="Customer",
        index=True
    )

    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(100), nullable=False)

    is_read = Column(Boolean, default=False)

    created_at = Column(DateTime, server_default=func.now())
