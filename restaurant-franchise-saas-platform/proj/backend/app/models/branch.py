from sqlalchemy import Column, Integer, String, ForeignKey

from app.db.database import Base


class Branch(Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)

    franchise_id = Column(
        Integer,
        ForeignKey("franchises.id")
    )

    branch_name = Column(String(100))

    address = Column(String(255))

    phone = Column(String(20))