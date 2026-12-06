from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.base import Base


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)

    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    score = Column(Integer, default=0)
    total_questions = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    quiz = relationship("Quiz")
    student = relationship("User")