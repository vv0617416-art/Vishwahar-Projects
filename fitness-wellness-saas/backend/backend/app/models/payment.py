from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id"), nullable=False)
    membership_id = Column(Integer, ForeignKey("memberships.id"), nullable=True)
    stripe_payment_id = Column(String(255))
    amount = Column(Float, nullable=False)
    status = Column(String(30), nullable=False)
    paid_at = Column(DateTime, nullable=True)

    member = relationship("Member")
    membership = relationship("Membership")