from sqlalchemy import Column, Integer, Float, String, ForeignKey
from app.db.database import Base


class Contract(Base):
    __tablename__ = "contracts"

    id = Column(Integer, primary_key=True, index=True)

    project_id = Column(
        Integer,
        ForeignKey("projects.id"),
        nullable=False
    )

    client_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    freelancer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    total_amount = Column(Float, nullable=False)
    start_date = Column(String(50))
    end_date = Column(String(50))

    status = Column(
        String(50),
        default="Active"
    )

    created_at = Column(String(50))