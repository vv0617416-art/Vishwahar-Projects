from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from app.db.database import Base


class SocialPost(Base):
    __tablename__ = "social_posts"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id"),
        nullable=False
    )

    social_account_id = Column(
        Integer,
        ForeignKey("social_accounts.id"),
        nullable=False
    )

    content = Column(
        Text,
        nullable=False
    )

    media_url = Column(
        String(500),
        nullable=True
    )

    scheduled_at = Column(
        DateTime,
        nullable=True
    )

    published_at = Column(
        DateTime,
        nullable=True
    )

    status = Column(
        String(50),
        default="Draft"
    )


    buffer_post_id = Column(
        String(100),
        nullable=True
    )

    buffer_due_at = Column(
        DateTime,
        nullable=True
    )