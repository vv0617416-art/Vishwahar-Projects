from sqlalchemy import Column, Integer, Text, ForeignKey
from app.db.database import Base


class FreelancerProfile(Base):
    __tablename__ = "freelancer_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    bio = Column(Text)
    hourly_rate = Column(Integer)