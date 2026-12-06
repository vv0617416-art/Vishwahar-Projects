from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime

from app.db.database import Base


class SocialAccount(Base):
    __tablename__ = "social_accounts"

    id = Column(Integer, primary_key=True, index=True)

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False
    )

    platform = Column(String(50), nullable=False)
    account_name = Column(String(100), nullable=False)

    account_id = Column(String(100), nullable=True)

    access_token = Column(String(500), nullable=False)
    token_expiry = Column(DateTime, nullable=True)

    connected_at = Column(
        DateTime,
        default=datetime.utcnow
    )