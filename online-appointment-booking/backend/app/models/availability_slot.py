from sqlalchemy import (
    Column,
    Integer,
    Date,
    Time,
    ForeignKey,
    Enum,
    UniqueConstraint
)
import enum

from app.core.database import Base


class SlotStatus(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    BOOKED = "BOOKED"


class AvailabilitySlot(Base):
    __tablename__ = "availability_slots"

    id = Column(Integer, primary_key=True, index=True)

    service_id = Column(
        Integer,
        ForeignKey("services.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    date = Column(Date, nullable=False, index=True)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)

    status = Column(
        Enum(SlotStatus),
        nullable=False,
        default=SlotStatus.AVAILABLE
    )

    __table_args__ = (
        UniqueConstraint(
            "service_id",
            "date",
            "start_time",
            "end_time",
            name="uq_service_slot"
        ),
    )