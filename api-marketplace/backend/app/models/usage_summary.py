from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class UsageSummary(Base):
    __tablename__ = "usage_summaries"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    developer_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
    )

    api_id: Mapped[int] = mapped_column(
        ForeignKey("apis.id"),
        nullable=False,
    )

    period_start: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
    )

    period_end: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
    )

    total_requests: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    successful_requests: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )

    failed_requests: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )