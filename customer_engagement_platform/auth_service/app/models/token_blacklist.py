from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime

from app.db.database import Base


class TokenBlacklist(Base):
    __tablename__ = "token_blacklist"

    id = Column(Integer, primary_key=True, index=True)

    jti = Column(
        String(100),
        unique=True,
        index=True,
        nullable=False,
    )

    revoked_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )