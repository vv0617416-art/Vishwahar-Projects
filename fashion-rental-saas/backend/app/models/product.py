from sqlalchemy import Column,Integer,String,Text,Float,DateTime
from sqlalchemy.sql import func
from app.database.base import Base

class Product(Base):

    __tablename__="products"

    id=Column(Integer,primary_key=True)

    name=Column(String(255))

    category=Column(String(100))

    description=Column(Text)

    rental_price=Column(Float)

    quantity_available=Column(Integer)

    image_url=Column(String(500))

    created_at=Column(
        DateTime(timezone=True),
        server_default=func.now()
    )