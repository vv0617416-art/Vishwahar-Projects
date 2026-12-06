from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class APIRequestLog(Base):
    __tablename__ = "api_request_logs"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    api_id: Mapped[int] = mapped_column(
        ForeignKey("apis.id"),
        nullable=False,
    )

    api_version_id: Mapped[int] = mapped_column(
        ForeignKey("api_versions.id"),
        nullable=False,
    )

    developer_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
    )

    endpoint_id: Mapped[int] = mapped_column(
        ForeignKey("api_endpoints.id"),
        nullable=False,
    )

    api_key_id: Mapped[int] = mapped_column(
        ForeignKey("api_keys.id"),
        nullable=False,
    )

    method: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
    )

    status_code: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    response_time_ms: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    request_timestamp: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )