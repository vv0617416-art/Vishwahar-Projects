from sqlalchemy import Column, Integer, String, ForeignKey

from app.db.database import Base


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    department_name = Column(String(255), nullable=False)