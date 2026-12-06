from sqlalchemy import Column, Integer, String, ForeignKey
from app.db.database import Base


class ProjectAttachment(Base):
    __tablename__ = "project_attachments"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    file_url = Column(String(255), nullable=False)
    file_name = Column(String(255), nullable=False)
    uploaded_at = Column(String(50))