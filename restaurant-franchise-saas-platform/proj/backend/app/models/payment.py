from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    ForeignKey
)

from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(
        Integer,
        ForeignKey("customer_orders.id")
    )

    stripe_payment_id = Column(
        String(255)
    )

    amount = Column(Float)

    status = Column(String(50))