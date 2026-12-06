from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Address(Base):

    __tablename__ = "addresses"

    id = Column(Integer, primary_key=True, index=True)

    profile_id = Column(
        Integer,
        ForeignKey("profiles.id"),
        nullable=False
    )

    address_line = Column(String(255), nullable=False)

    city = Column(String(100), nullable=False)

    state = Column(String(100), nullable=False)

    country = Column(String(100), nullable=False)

    postal_code = Column(String(20), nullable=False)

    is_default = Column(Boolean, default=False)

    profile = relationship(
        "Profile",
        back_populates="addresses"
    )