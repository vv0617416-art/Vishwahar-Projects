from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import ForeignKey

from app.db.base import Base


class Payment(Base):

    __tablename__ = "payments"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    invoice_id = Column(
        Integer,
        ForeignKey("invoices.id"),
        nullable=False
    )

    stripe_payment_id = Column(
        String(255),
        nullable=True
    )

    amount = Column(
        Integer,
        nullable=False
    )

    status = Column(
        String(50),
        default="pending"
    )