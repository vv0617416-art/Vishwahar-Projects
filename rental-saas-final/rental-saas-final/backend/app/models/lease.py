from sqlalchemy import Column, Integer, ForeignKey, Date, String
from app.db.database import Base


class Lease(Base):
    __tablename__ = "leases"

    id = Column(Integer, primary_key=True, index=True)

    property_id = Column(Integer, ForeignKey("properties.id"))
    tenant_id = Column(Integer, ForeignKey("users.id"))

    start_date = Column(Date)
    end_date = Column(Date)

    monthly_rent = Column(Integer)

    status = Column(String(50), default="active")  # ✅ MUST BE THIS