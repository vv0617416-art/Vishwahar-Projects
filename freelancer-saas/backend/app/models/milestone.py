from sqlalchemy import Column, Integer, Float, String, Text, ForeignKey
from app.db.database import Base


class Milestone(Base):
    __tablename__ = "milestones"

    id = Column(Integer, primary_key=True, index=True)

    contract_id = Column(
        Integer,
        ForeignKey("contracts.id"),
        nullable=False
    )

    title = Column(String(150), nullable=False)
    description = Column(Text)
    amount = Column(Float, nullable=False)
    due_date = Column(String(50))

    status = Column(
        String(50),
        default="Pending"
    )

    created_at = Column(String(50))