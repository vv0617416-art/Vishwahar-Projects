from sqlalchemy import Column, Integer, ForeignKey, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class GuideAssignment(Base):
    __tablename__ = "guide_assignments"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    package_id = Column(
        Integer,
        ForeignKey("tour_packages.id", ondelete="CASCADE"),
        nullable=False
    )

    guide_id = Column(
        Integer,
        ForeignKey("tour_guides.id", ondelete="CASCADE"),
        nullable=False
    )

    assigned_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    assignment_status = Column(
        String(50),
        default="assigned",
        nullable=False
    )

    package = relationship(
        "TourPackage",
        back_populates="guide_assignments"
    )

    guide = relationship(
        "TourGuide",
        back_populates="guide_assignments"
    )