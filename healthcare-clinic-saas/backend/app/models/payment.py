from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import Numeric
from sqlalchemy import String
from sqlalchemy import ForeignKey

from sqlalchemy.orm import relationship

from app.db.base import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    invoice_id = Column(
        Integer,
        ForeignKey("invoices.id"),
        nullable=False
    )

    amount = Column(
        Numeric(10, 2),
        nullable=False
    )

    payment_type = Column(
        String(50),
        nullable=False
    )

    status = Column(
        String(50),
        default="paid"
    )

    reference_id = Column(
        String(255),
        nullable=False
    )

    # Relationships

    invoice = relationship(
        "Invoice",
        back_populates="payments"
    )