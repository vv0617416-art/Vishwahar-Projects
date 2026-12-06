from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id                  = Column(Integer, primary_key=True, index=True)
    email               = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password     = Column(String(255), nullable=False)
    role                = Column(String(20), default="student")   # student | instructor
    is_active           = Column(Boolean, default=True)
    stripe_customer_id  = Column(String(255), nullable=True)
    created_at          = Column(DateTime, default=datetime.utcnow)

    enrollments         = relationship("Enrollment", back_populates="user")
    subscription        = relationship("Subscription", back_populates="user", uselist=False)
