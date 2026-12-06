from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime
from app.db.database import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    lease_id = Column(Integer, ForeignKey("leases.id"))
    user_id = Column(Integer, ForeignKey("users.id"))

    amount = Column(Integer)
    status = Column(String(50), default="pending")  # ✅ important
    stripe_payment_id = Column(String(255))

    created_at = Column(DateTime, default=datetime.utcnow)  # ✅ NEW FIELD
    tenant_id = Column(Integer, nullable=True)