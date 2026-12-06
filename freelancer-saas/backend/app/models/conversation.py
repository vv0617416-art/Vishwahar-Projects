from sqlalchemy import Column, Integer, ForeignKey
from app.db.database import Base


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    client_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    freelancer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )