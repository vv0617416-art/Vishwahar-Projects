
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    UniqueConstraint,
    func
)

from app.core.database import Base


class Enrollment(Base):

    __tablename__ = "enrollments"

    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "course_id",
            name="unique_student_course"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    student_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    course_id = Column(
        Integer,
        nullable=False,
        index=True
    )

    status = Column(
        String(30),
        nullable=False,
        default="Enrolled"
    )

    enrolled_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
