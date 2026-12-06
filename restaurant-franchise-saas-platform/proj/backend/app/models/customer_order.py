from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    DateTime,
    ForeignKey
)
from sqlalchemy.sql import func

from app.db.database import Base


class CustomerOrder(Base):
    __tablename__ = "customer_orders"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    branch_id = Column(
        Integer,
        ForeignKey("branches.id")
    )

    total_amount = Column(Float)

    payment_status = Column(
        String(50),
        default="pending"
    )

    order_status = Column(
        String(50),
        default="pending"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )