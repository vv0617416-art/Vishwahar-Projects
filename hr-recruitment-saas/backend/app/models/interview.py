from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
)

from app.db.database import Base


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    application_id = Column(
        Integer,
        ForeignKey("job_applications.id"),
        nullable=False,
    )

    interviewer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    interview_date = Column(
        DateTime,
        nullable=False,
    )

    meeting_link = Column(
        String(500),
        nullable=True,
    )

    calendar_event_id = Column(
        String(255),
        nullable=True,
    )

    status = Column(
        String(50),
        default="Scheduled",
        nullable=False,
    )