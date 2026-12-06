from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.base import Base


class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"

    id = Column(Integer, primary_key=True, index=True)

    assignment_id = Column(
        Integer,
        ForeignKey("assignments.id"),
        nullable=False
    )

    student_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    submission_text = Column(
        String(2000),
        nullable=False
    )

  
    file_url = Column(
        String(500),
        nullable=True
    )

    original_file_name = Column(
        String(255),
        nullable=True
    )

    grade = Column(
        Integer,
        default=0
    )

    submitted_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    assignment = relationship("Assignment")
    student = relationship("User")