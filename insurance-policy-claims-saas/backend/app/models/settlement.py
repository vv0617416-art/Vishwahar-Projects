from sqlalchemy import (
    Column,
    Integer,
    Numeric,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class Settlement(Base):
    __tablename__ = "settlements"

    id = Column(Integer, primary_key=True, index=True)

    claim_id = Column(
        Integer,
        ForeignKey("claims.id"),
        nullable=False,
        unique=True,
        index=True
    )

    settlement_amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    settlement_date = Column(
        DateTime,
        default=datetime.utcnow
    )

    claim = relationship(
        "Claim",
        back_populates="settlement"
    )