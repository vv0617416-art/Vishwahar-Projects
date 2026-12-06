from sqlalchemy import Column, Integer, Float, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    hospital_id = Column(
        Integer,
        ForeignKey("hospitals.id"),
        nullable=False
    )

    invoice_id = Column(
        Integer,
        ForeignKey("invoices.id")
    )

    amount = Column(Float)

    payment_intent_id = Column(String(255))

    payment_status = Column(String(50))

    hospital = relationship("Hospital")

    invoice = relationship("Invoice")