from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class Trainer(Base):
    __tablename__ = "trainers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    studio_id = Column(Integer, ForeignKey("studios.id"), nullable=False)
    specialization = Column(String(100))
    experience = Column(Integer)
    profile_image_url = Column(String(255))

    user = relationship("User")
    studio = relationship("Studio")