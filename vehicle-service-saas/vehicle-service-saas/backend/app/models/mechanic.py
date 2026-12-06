from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Mechanic(Base):
    __tablename__ = "mechanics"

    id = Column(Integer, primary_key=True, index=True)

    # Link to users table (login account)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    service_center_id = Column(
        Integer,
        ForeignKey("service_centers.id"),
        nullable=False
    )

    full_name = Column(String(100), nullable=False)

    email = Column(String(100), unique=True, nullable=False)

    phone = Column(String(20), nullable=False)

    specialization = Column(String(100), nullable=False)

    experience = Column(Integer, default=0)

    status = Column(
        String(30),
        default="Available"
    )

    service_center = relationship("ServiceCenter")

    user = relationship("User")