from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base import Base


class ExamQuestion(Base):
    __tablename__ = "exam_questions"

    id = Column(Integer, primary_key=True, index=True)

    exam_id = Column(
        Integer,
        ForeignKey("exams.id"),
        nullable=False,
    )

    question = Column(String(1000), nullable=False)

    option_a = Column(String(255), nullable=False)

    option_b = Column(String(255), nullable=False)

    option_c = Column(String(255), nullable=False)

    option_d = Column(String(255), nullable=False)

    correct_answer = Column(String(1), nullable=False)

    marks = Column(Integer, default=1)

    exam = relationship(
        "Exam",
        back_populates="questions",
    )