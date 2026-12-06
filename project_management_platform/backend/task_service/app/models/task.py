from sqlalchemy import Column, Integer, String, Text, Date, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(Integer, nullable=False, index=True)

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=True)

    assigned_to = Column(Integer, nullable=False)

    created_by = Column(Integer, nullable=False)

    status = Column(String(30), default="Todo", nullable=False)

    priority = Column(String(20), default="Medium", nullable=False)

    due_date = Column(Date, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )