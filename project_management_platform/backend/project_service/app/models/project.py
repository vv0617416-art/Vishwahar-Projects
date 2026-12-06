from sqlalchemy import Column, Integer, String, Text, Date, DateTime
from sqlalchemy import ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)

    organization_id = Column(Integer, nullable=False, index=True)

    name = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    start_date = Column(Date, nullable=False)

    deadline = Column(Date, nullable=False)

    status = Column(
        String(30),
        nullable=False,
        default="Active"
    )

    project_manager_id = Column(Integer, nullable=False)

    created_by = Column(Integer, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )