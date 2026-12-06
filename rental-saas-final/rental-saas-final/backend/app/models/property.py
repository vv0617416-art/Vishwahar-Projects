from sqlalchemy import Column, Integer, String, ForeignKey
from app.db.database import Base

class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255))
    location = Column(String(255))
    price = Column(Integer)
    tenant_id = Column(Integer, nullable=True)