from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Date, DateTime, ForeignKey, Index, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    expense_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    category_id: Mapped[int] = mapped_column(
        ForeignKey("expense_categories.id"),
        nullable=False,
        index=True,
    )

    amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    expense_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="DRAFT",
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    # Relationships
    user = relationship(
        "User",
        back_populates="expenses",
    )

    category = relationship(
        "ExpenseCategory",
        back_populates="expenses",
    )

    receipt = relationship(
        "Receipt",
        back_populates="expense",
        uselist=False,
        cascade="all, delete-orphan",
    )

    approval = relationship(
        "Approval",
        back_populates="expense",
        uselist=False,
        cascade="all, delete-orphan",
    )

    payment = relationship(
        "Payment",
        back_populates="expense",
        uselist=False,
        cascade="all, delete-orphan",
    )


Index(
    "ix_expenses_user_status",
    Expense.user_id,
    Expense.status,
)

Index(
    "ix_expenses_category_status",
    Expense.category_id,
    Expense.status,
)