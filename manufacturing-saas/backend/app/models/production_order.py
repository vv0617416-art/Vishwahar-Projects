from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ProductionOrder(Base):
    __tablename__ = "production_orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    organization_id: Mapped[int] = mapped_column(
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False,
        index=True
    )
    order_number: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True,
        index=True
    )
    planned_quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )
    priority: Mapped[str] = mapped_column(String(50), nullable=False)
    status: Mapped[str] = mapped_column(String(50), nullable=False)
    planned_start_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )
    planned_end_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )
    actual_start_date: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )
    actual_end_date: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )
    created_by: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )