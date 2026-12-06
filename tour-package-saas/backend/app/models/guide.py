from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class TourGuide(Base):
    __tablename__ = "tour_guides"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    specialization = Column(
        String(100),
        nullable=False
    )

    user = relationship(
        "User",
        back_populates="tour_guide"
    )

    guide_assignments = relationship(
        "GuideAssignment",
        back_populates="guide",
        cascade="all, delete-orphan"
    )