from sqlalchemy import Boolean, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class RawMaterial(Base):
    __tablename__ = "raw_materials"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    organization_id: Mapped[int] = mapped_column(
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    material_code: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True
    )
    unit: Mapped[str] = mapped_column(String(50), nullable=False)
    minimum_stock: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )
    current_stock: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )
    cost_per_unit: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )