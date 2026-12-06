from sqlalchemy import Column, Integer, String, ForeignKey, Float
from sqlalchemy.orm import relationship

from app.db.base import Base


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id")
    )

    title = Column(String(200), nullable=False)
    description = Column(String(500))
    instructor = Column(String(100))
    duration = Column(String(50))

  
    price = Column(Float, nullable=False)

  
    image_url = Column(
        String(500),
        nullable=True
    )

    organization = relationship("Organization")