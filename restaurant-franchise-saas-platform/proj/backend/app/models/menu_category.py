from sqlalchemy import Column, Integer, String, ForeignKey

from app.db.database import Base


class MenuCategory(Base):
    __tablename__ = "menu_categories"

    id = Column(Integer, primary_key=True, index=True)

    branch_id = Column(
        Integer,
        ForeignKey("branches.id")
    )

    name = Column(String(100), nullable=False)