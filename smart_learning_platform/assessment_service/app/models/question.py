
from sqlalchemy import Column, Integer, String, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.core.database import Base


class Question(Base):

    __tablename__ = "questions"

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

    question_text = Column(
        String(1000),
        nullable=False
    )

    options = Column(
        JSON,
        nullable=False
    )

    correct_option = Column(
        String(500),
        nullable=False
    )

    assessment = relationship(
        "Assessment",
        back_populates="questions"
    )
