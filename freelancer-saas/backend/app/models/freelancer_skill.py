from sqlalchemy import Column, Integer, ForeignKey
from app.db.database import Base


class FreelancerSkill(Base):
    __tablename__ = "freelancer_skills"

    id = Column(Integer, primary_key=True, index=True)
    freelancer_id = Column(
        Integer,
        ForeignKey("freelancer_profiles.id"),
        nullable=False
    )
    skill_id = Column(
        Integer,
        ForeignKey("skills.id"),
        nullable=False
    )