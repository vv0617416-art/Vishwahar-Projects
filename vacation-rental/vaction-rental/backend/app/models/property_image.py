from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey
)

from app.core.database import Base

class PropertyImage(Base):

    __tablename__ = "property_images"

    id = Column(Integer, primary_key=True)

    property_id = Column(
        Integer,
        ForeignKey("properties.id")
    )

    image_url = Column(String(255))