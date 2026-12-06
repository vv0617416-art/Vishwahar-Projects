from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.db.database import Base


class Deliverable(Base):
    __tablename__ = "deliverables"

    id = Column(Integer, primary_key=True, index=True)

    milestone_id = Column(
        Integer,
        ForeignKey("milestones.id"),
        nullable=False
    )

    freelancer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    file_url = Column(String(255))
    description = Column(Text)

    submitted_at = Column(String(50))

    status = Column(
        String(50),
        default="Submitted"
    )