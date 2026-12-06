from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
)
from sqlalchemy.sql import func

from app.db.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False,
    )

    recruiter_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    title = Column(String(150), nullable=False)

    description = Column(String(1000), nullable=False)

    location = Column(String(100), nullable=False)

    salary_range = Column(String(100), nullable=False)

    employment_type = Column(String(50), nullable=False)

    status = Column(
        String(30),
        default="Open",
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )