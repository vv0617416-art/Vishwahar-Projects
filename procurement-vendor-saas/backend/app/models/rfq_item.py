
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class RFQItem(Base):
    __tablename__ = "rfq_items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    rfq_id: Mapped[int] = mapped_column(
        ForeignKey("rfqs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    item_name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    quantity: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), nullable=False
    )
    unit: Mapped[str] = mapped_column(String(30), nullable=False)

    rfq = relationship("RFQ", back_populates="items")
