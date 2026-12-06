from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class Member(Base):
    __tablename__ = "members"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    studio_id = Column(
        Integer,
        ForeignKey("studios.id"),
        nullable=False
    )

    membership_id = Column(
        Integer,
        nullable=True
    )

    qr_code = Column(
        String(255),
        unique=True
    )

    profile_image_url = Column(
        String(500),
        nullable=True
    )

    joined_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship("User")

    studio = relationship("Studio")