
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Assessment(Base):

    __tablename__ = "assessments"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    course_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    title = Column(
        String(200),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    instructor_id = Column(
        Integer,
        nullable=False
    )

    start_at = Column(
        DateTime,
        nullable=False
    )

    end_at = Column(
        DateTime,
        nullable=False
    )

    created_at = Column(
        DateTime,
        nullable=False
    )

    questions = relationship(
        "Question",
        back_populates="assessment",
        cascade="all, delete-orphan"
    )
