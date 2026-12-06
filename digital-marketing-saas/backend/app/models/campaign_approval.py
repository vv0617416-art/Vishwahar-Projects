from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from datetime import datetime

from app.db.database import Base


class CampaignApproval(Base):
    __tablename__ = "campaign_approvals"

    id = Column(Integer, primary_key=True, index=True)

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id"),
        nullable=False
    )

    client_id = Column(
        Integer,
        ForeignKey("clients.id"),
        nullable=False
    )

    status = Column(String(50), default="Pending")

    comments = Column(Text, nullable=True)

    reviewed_at = Column(DateTime, nullable=True)