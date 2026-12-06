from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from app.db.database import Base


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)

    hospital_name = Column(String(255), nullable=False)

    address = Column(String(500), nullable=False)

    subscription_plan = Column(String(100), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())