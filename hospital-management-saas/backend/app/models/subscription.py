from sqlalchemy import Column, Integer, String, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)

    hospital_id = Column(Integer, ForeignKey("hospitals.id"))

    plan_name = Column(String(50))
    price = Column(Integer)
    start_date = Column(Date)
    end_date = Column(Date)
    status = Column(String(30))

    hospital = relationship("Hospital")