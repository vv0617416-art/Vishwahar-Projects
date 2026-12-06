from sqlalchemy import Column, Integer, String, Float
from app.database.base import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)

    reference_id = Column(String(255))

    payment_type = Column(String(50))

    amount = Column(Float)

    status = Column(String(50))