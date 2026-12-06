from sqlalchemy import Column, Integer, String, ForeignKey, Float

from app.db.database import Base

class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)

    branch_id = Column(
        Integer,
        ForeignKey("branches.id")
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    designation = Column(String(100))

    salary = Column(Float)