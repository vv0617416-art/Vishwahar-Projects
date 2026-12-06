from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.db.database import SessionLocal

from app.models.freelancer import FreelancerProfile
from app.models.skill import Skill
from app.models.freelancer_skill import FreelancerSkill
from app.models.portfolio import Portfolio

from app.core.security import get_current_user

from app.schemas.freelancer import (
    FreelancerProfileCreate,
    SkillCreate,
    PortfolioCreate
)

from app.utils.cloudinary import upload_file


router = APIRouter(
    prefix="/freelancer",
    tags=["Freelancer"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================================================
# Create Freelancer Profile
# =========================================================

@router.post("/profile")
def create_profile(
    data: FreelancerProfileCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can create profile"
        )

    existing = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Profile already exists"
        )

    profile = FreelancerProfile(
        user_id=current_user["user_id"],
        bio=data.bio,
        hourly_rate=data.hourly_rate
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return {
        "message": "Profile created successfully",
        "profile_id": profile.id
    }


# =========================================================
# Upload Freelancer Profile Image
# =========================================================

@router.post("/profile/image")
def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can upload profile image"
        )

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create profile first"
        )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed"
        )

    image_url = upload_file(file)

    profile.profile_image_url = image_url

    db.commit()
    db.refresh(profile)

    return {
        "message": "Profile image uploaded successfully",
        "profile_image_url": image_url
    }


# =========================================================
# Get Freelancer Profile
# =========================================================

@router.get("/profile")
def get_profile(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return profile


# =========================================================
# Create / Add Skill
# =========================================================

@router.post("/skills")
def create_skill(
    data: SkillCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can add skills"
        )

    # Get freelancer profile
    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create profile first"
        )

    # Remove unnecessary spaces
    skill_name = data.name.strip()

    if not skill_name:
        raise HTTPException(
            status_code=400,
            detail="Skill name is required"
        )

    # Check whether skill already exists
    skill = db.query(Skill).filter(
        Skill.name == skill_name
    ).first()

    # Create skill only if it does not exist
    if not skill:
        skill = Skill(
            name=skill_name
        )

        db.add(skill)
        db.commit()
        db.refresh(skill)

    # Check whether freelancer already has this skill
    existing_skill = db.query(FreelancerSkill).filter(
        FreelancerSkill.freelancer_id == profile.id,
        FreelancerSkill.skill_id == skill.id
    ).first()

    if existing_skill:
        return {
            "message": "Skill already added to your profile",
            "skill_id": skill.id,
            "skill_name": skill.name
        }

    # Add existing/new skill to freelancer
    freelancer_skill = FreelancerSkill(
        freelancer_id=profile.id,
        skill_id=skill.id
    )

    db.add(freelancer_skill)
    db.commit()
    db.refresh(freelancer_skill)

    return {
        "message": "Skill added successfully",
        "skill_id": skill.id,
        "skill_name": skill.name
    }


# =========================================================
# Add Existing Skill to Freelancer
# =========================================================

@router.post("/skills/{skill_id}")
def add_skill(
    skill_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can add skills"
        )

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create profile first"
        )

    skill = db.query(Skill).filter(
        Skill.id == skill_id
    ).first()

    if not skill:
        raise HTTPException(
            status_code=404,
            detail="Skill not found"
        )

    # Prevent duplicate freelancer-skill relationship
    existing_skill = db.query(FreelancerSkill).filter(
        FreelancerSkill.freelancer_id == profile.id,
        FreelancerSkill.skill_id == skill.id
    ).first()

    if existing_skill:
        return {
            "message": "Skill already added to your profile",
            "skill_id": skill.id,
            "skill_name": skill.name
        }

    freelancer_skill = FreelancerSkill(
        freelancer_id=profile.id,
        skill_id=skill.id
    )

    db.add(freelancer_skill)
    db.commit()
    db.refresh(freelancer_skill)

    return {
        "message": "Skill added successfully",
        "skill_id": skill.id,
        "skill_name": skill.name
    }


# =========================================================
# Create Portfolio
# =========================================================

@router.post("/portfolio")
def create_portfolio(
    data: PortfolioCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can create portfolio"
        )

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create profile first"
        )

    portfolio = Portfolio(
        freelancer_id=profile.id,
        title=data.title,
        description=data.description,
        image_url=data.image_url,
        project_url=data.project_url
    )

    db.add(portfolio)
    db.commit()
    db.refresh(portfolio)

    return {
        "message": "Portfolio created successfully",
        "portfolio_id": portfolio.id
    }


# =========================================================
# Get Freelancer Skills
# =========================================================

@router.get("/skills")
def get_skills(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    skills = db.query(Skill).join(
        FreelancerSkill,
        Skill.id == FreelancerSkill.skill_id
    ).filter(
        FreelancerSkill.freelancer_id == profile.id
    ).all()

    return skills


# =========================================================
# Get Freelancer Portfolio
# =========================================================

@router.get("/portfolio")
def get_portfolio(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    portfolios = db.query(Portfolio).filter(
        Portfolio.freelancer_id == profile.id
    ).all()

    return portfolios


# =========================================================
# Freelancer Dashboard
# =========================================================

@router.get("/dashboard")
def freelancer_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can access dashboard"
        )

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    skills_count = db.query(FreelancerSkill).filter(
        FreelancerSkill.freelancer_id == profile.id
    ).count()

    portfolio_count = db.query(Portfolio).filter(
        Portfolio.freelancer_id == profile.id
    ).count()

    return {
        "user_id": current_user["user_id"],
        "profile_id": profile.id,
        "bio": profile.bio,
        "hourly_rate": profile.hourly_rate,
        "skills_count": skills_count,
        "portfolio_count": portfolio_count
    }


# =========================================================
# Upload Portfolio Image
# =========================================================

@router.post("/portfolio/image")
def upload_portfolio_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can upload portfolio image"
        )

    profile = db.query(FreelancerProfile).filter(
        FreelancerProfile.user_id == current_user["user_id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create profile first"
        )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed"
        )

    image_url = upload_file(file)

    return {
        "message": "Portfolio image uploaded successfully",
        "image_url": image_url
    }