from decimal import Decimal

from sqlalchemy import Boolean, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class APIPlan(Base):
    __tablename__ = "api_plans"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    api_id: Mapped[int] = mapped_column(
        ForeignKey("apis.id"),
        nullable=False,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    requests_per_month: Mapped[int] = mapped_column(
        nullable=False,
    )

    requests_per_minute: Mapped[int] = mapped_column(
        nullable=False,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )