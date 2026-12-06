from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey
from app.db.database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    title = Column(String(150), nullable=False)
    description = Column(Text)
    budget_min = Column(Float)
    budget_max = Column(Float)
    deadline = Column(String(50))
    status = Column(String(50), default="Draft")
    created_at = Column(String(50))