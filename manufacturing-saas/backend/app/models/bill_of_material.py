from sqlalchemy import ForeignKey, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class BillOfMaterial(Base):
    __tablename__ = "bill_of_materials"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False,
        index=True
    )
    material_id: Mapped[int] = mapped_column(
        ForeignKey("raw_materials.id"),
        nullable=False,
        index=True
    )
    required_quantity: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )