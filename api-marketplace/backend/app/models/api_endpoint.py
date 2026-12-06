from sqlalchemy import Boolean, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class APIEndpoint(Base):
    __tablename__ = "api_endpoints"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    api_version_id: Mapped[int] = mapped_column(
        ForeignKey("api_versions.id"),
        nullable=False,
    )

    method: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
    )

    path: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    authentication_required: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )