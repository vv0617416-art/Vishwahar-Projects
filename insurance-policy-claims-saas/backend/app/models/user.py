from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(
        Integer,
        ForeignKey("insurance_companies.id"),
        nullable=True,
        index=True
    )
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship(
        "InsuranceCompany",
        back_populates="users"
    )

    customer_policies = relationship(
        "CustomerPolicy",
        back_populates="customer",
        foreign_keys="CustomerPolicy.customer_id"
    )

    claims = relationship(
        "Claim",
        back_populates="customer",
        foreign_keys="Claim.customer_id"
    )

    survey_reports = relationship(
        "SurveyReport",
        back_populates="surveyor",
        foreign_keys="SurveyReport.surveyor_id"
    )
    
    identity_document_url = Column(
    String(500),
    nullable=True
    )