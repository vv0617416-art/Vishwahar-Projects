from sqlalchemy import Column,Integer,String,DateTime
from sqlalchemy.sql import func
from app.database.base import Base

class User(Base):

    __tablename__="users"

    id=Column(Integer,primary_key=True,index=True)

    email=Column(String(255),unique=True)

    hashed_password=Column(String(255))

    role=Column(String(50))

    created_at=Column(
        DateTime(timezone=True),
        server_default=func.now()
    )