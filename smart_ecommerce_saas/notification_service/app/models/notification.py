from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, nullable=False, index=True)

    order_id = Column(Integer, nullable=True)

    payment_id = Column(Integer, nullable=True)

    title = Column(String(255), nullable=False)

    message = Column(Text, nullable=False)

    notification_type = Column(
        String(50),
        nullable=False,
        default="Email"
    )

    status = Column(
        String(30),
        nullable=False,
        default="Pending"
    )

    recipient_email = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    sent_at = Column(
        DateTime(timezone=True),
        nullable=True
    )