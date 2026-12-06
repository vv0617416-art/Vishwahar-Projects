from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class SLATracking(Base):
    __tablename__ = "sla_tracking"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    incident_id: Mapped[int] = mapped_column(
        ForeignKey("incidents.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    sla_policy_id: Mapped[int] = mapped_column(
        ForeignKey("sla_policies.id"), nullable=False
    )

    first_response_deadline: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    resolution_deadline: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )

    first_response_breached: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    resolution_breached: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    is_paused: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    paused_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    total_paused_seconds: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    incident = relationship("Incident")
    sla_policy = relationship("SLAPolicy")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, nullable=False
    )