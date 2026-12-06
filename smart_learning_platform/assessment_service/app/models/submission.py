
from sqlalchemy import (
    Column,
    Integer,
    DateTime,
    JSON,
    ForeignKey,
    UniqueConstraint
)

from app.core.database import Base


class Submission(Base):

    __tablename__ = "submissions"

    __table_args__ = (
        UniqueConstraint(
            "assessment_id",
            "student_id",
            name="unique_student_assessment"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    assessment_id = Column(
        Integer,
        ForeignKey("assessments.id"),
        nullable=False
    )

    student_id = Column(
        Integer,
        nullable=False
    )

    answers = Column(
        JSON,
        nullable=False
    )

    score = Column(
        Integer,
        nullable=False
    )

    total_questions = Column(
        Integer,
        nullable=False
    )

    submitted_at = Column(
        DateTime,
        nullable=False
    )
