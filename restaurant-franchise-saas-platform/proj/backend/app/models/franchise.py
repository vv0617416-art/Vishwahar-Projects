from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.db.database import Base

class Franchise(Base):
    __tablename__ = "franchises"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    franchise_name = Column(String(150), nullable=False)
    subscription_plan = Column(String(50), default="basic")
    created_at = Column(DateTime(timezone=True),
    server_default=func.now())