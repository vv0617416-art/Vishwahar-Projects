from sqlalchemy import Column, Integer, String, ForeignKey

from app.db.database import Base


class Inventory(Base):
    __tablename__ = "inventories"

    id = Column(Integer, primary_key=True, index=True)

    branch_id = Column(
        Integer,
        ForeignKey("branches.id")
    )

    item_name = Column(String(100))

    quantity = Column(Integer)

    minimum_stock = Column(Integer)