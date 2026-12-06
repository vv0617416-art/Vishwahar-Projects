
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class EvaluationScore(Base):
    __tablename__ = "evaluation_scores"

    __table_args__ = (
        UniqueConstraint(
            "quotation_id",
            name="uq_evaluation_quotation",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    quotation_id: Mapped[int] = mapped_column(
        ForeignKey("quotations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    evaluated_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
    )

    price_score: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), nullable=False
    )
    delivery_score: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), nullable=False
    )
    compliance_score: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), nullable=False
    )
    total_score: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), nullable=False
    )

    comments: Mapped[str | None] = mapped_column(Text, nullable=True)

    decision: Mapped[str] = mapped_column(
        String(30), nullable=False, default="PENDING"
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
