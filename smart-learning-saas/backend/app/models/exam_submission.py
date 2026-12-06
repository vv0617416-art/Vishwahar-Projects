from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base import Base


class ExamSubmission(Base):
    __tablename__ = "exam_submissions"

    id = Column(Integer, primary_key=True, index=True)

    attempt_id = Column(
        Integer,
        ForeignKey("exam_attempts.id"),
        nullable=False,
    )

    question_id = Column(
        Integer,
        ForeignKey("exam_questions.id"),
        nullable=False,
    )

    selected_answer = Column(
        String(1),
        nullable=False,
    )

    attempt = relationship(
        "ExamAttempt",
        back_populates="submissions",
    )

    question = relationship("ExamQuestion")