from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id                      = Column(Integer, primary_key=True, index=True)
    user_id                 = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    stripe_customer_id      = Column(String(255), nullable=True)
    stripe_subscription_id  = Column(String(255), nullable=True)
    plan                    = Column(String(20), default="free")  
    status                  = Column(String(30), default="active")  
    current_period_end      = Column(DateTime, nullable=True)
    created_at              = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="subscription")
