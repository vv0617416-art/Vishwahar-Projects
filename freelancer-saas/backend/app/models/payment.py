from sqlalchemy import Column, Integer, Float, String, ForeignKey
from app.db.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    milestone_id = Column(
        Integer,
        ForeignKey("milestones.id"),
        nullable=False
    )

    payer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    amount = Column(Float, nullable=False)
    stripe_payment_id = Column(String(255))
    status = Column(String(50), default="Pending")
    paid_at = Column(String(50))
    created_at = Column(String(50))