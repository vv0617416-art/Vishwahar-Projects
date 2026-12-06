from sqlalchemy import Column, Integer, String, Text, ForeignKey
from app.db.database import Base


class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True, index=True)
    freelancer_id = Column(
        Integer,
        ForeignKey("freelancer_profiles.id"),
        nullable=False
    )
    title = Column(String(150), nullable=False)
    description = Column(Text)
    image_url = Column(String(255))
    project_url = Column(String(255))
    created_at = Column(String(50))