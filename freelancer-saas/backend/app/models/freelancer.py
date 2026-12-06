from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey
from app.db.database import Base


class FreelancerProfile(Base):
    __tablename__ = "freelancer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    bio = Column(Text)
    hourly_rate = Column(Float)
    experience_years = Column(Integer)
    availability = Column(String(50))
    profile_image_url = Column(String(255))
    rating = Column(Float, default=0)
    created_at = Column(String(50))