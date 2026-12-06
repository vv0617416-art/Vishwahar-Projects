import enum
import uuid

from datetime import datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    Enum,
    UniqueConstraint
)

from app.core.database import Base


class PaymentStatus(str, enum.Enum):
    Pending = "Pending"
    Success = "Success"
    Failed = "Failed"


class Payment(Base):

    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    booking_id = Column(
        Integer,
        nullable=False,
        unique=True,
        index=True
    )

    user_id = Column(Integer, nullable=False)

    amount = Column(Numeric(10, 2), nullable=False)

    payment_method = Column(String(50), nullable=False)

    status = Column(
        Enum(PaymentStatus),
        default=PaymentStatus.Pending,
        nullable=False
    )

    transaction_reference = Column(
        String(100),
        unique=True,
        default=lambda: str(uuid.uuid4())
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )