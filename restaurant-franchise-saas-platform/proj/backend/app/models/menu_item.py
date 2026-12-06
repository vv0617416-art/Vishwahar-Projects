from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Float,
    Boolean
)

from app.db.database import Base


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)

    category_id = Column(
        Integer,
        ForeignKey("menu_categories.id")
    )

    name = Column(String(100))

    description = Column(String(255))

    price = Column(Float)

    image_url = Column(String(500))

    is_available = Column(
        Boolean,
        default=True
    )