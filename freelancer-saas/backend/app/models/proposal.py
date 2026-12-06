from sqlalchemy import Column, Integer, Float, String, Text, ForeignKey
from app.db.database import Base


class Proposal(Base):
    __tablename__ = "proposals"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    freelancer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    bid_amount = Column(Float, nullable=False)
    estimated_days = Column(Integer, nullable=False)
    cover_letter = Column(Text)

    status = Column(
        String(50),
        default="Pending"
    )

    created_at = Column(String(50))