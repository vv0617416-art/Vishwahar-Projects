from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import DateTime
from sqlalchemy.sql import func

from app.db.base import Base

class User(Base):

    __tablename__ = "users"

    id = Column(Integer, primary_key=True)

    name = Column(String(255))

    email = Column(String(255), unique=True)

    password = Column(String(255))

    role = Column(String(50))

    created_at = Column(
        DateTime,
        server_default=func.now()
    )