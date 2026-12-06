from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    Token,
)

from app.models.user import User
from app.models.subscription import Subscription
from app.models.organization import Organization

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)




@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user: UserCreate,
    db: Session = Depends(get_db),
):
   

    existing_user = (
        db.query(User)
        .filter(User.email == user.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

   
    role = user.role.lower().strip()

    allowed_roles = [
        "company_admin",
        "recruiter",
        "hr_manager",
        "candidate",
    ]

    if role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user role",
        )

    organization_id = user.organization_id


    if role == "company_admin":

        company_name = f"{user.name}'s Organization"

       
        new_organization = Organization(
            company_name=company_name,
            subscription_plan="free",
        )

        db.add(new_organization)
        db.flush()

       
        organization_id = new_organization.id

        
        new_subscription = Subscription(
            organization_id=organization_id,
            plan="free",
            status="active",
        )

        db.add(new_subscription)

   

    elif role in ["recruiter", "hr_manager"]:

        if organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"{role.replace('_', ' ').title()} "
                    "must belong to an organization"
                ),
            )

        organization = (
            db.query(Organization)
            .filter(
                Organization.id == organization_id
            )
            .first()
        )

        if organization is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Organization not found",
            )

 

    if role == "recruiter":

        subscription = (
            db.query(Subscription)
            .filter(
                Subscription.organization_id
                == organization_id
            )
            .first()
        )

        if subscription is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "No subscription found "
                    "for this organization"
                ),
            )

        if subscription.status.lower() != "active":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Organization subscription is not active",
            )

        if subscription.plan.lower() == "free":

            recruiter_count = (
                db.query(User)
                .filter(
                    User.organization_id == organization_id,
                    User.role == "recruiter",
                )
                .count()
            )

            if recruiter_count >= 2:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        "Free plan allows maximum 2 recruiters. "
                        "Upgrade to Pro plan for unlimited recruiters."
                    ),
                )

 

    elif role == "candidate":
        organization_id = None



    new_user = User(
        organization_id=organization_id,
        name=user.name,
        email=user.email,
        hashed_password=hash_password(user.password),
        role=role,
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to register user",
        )

    return new_user




@router.post(
    "/login",
    response_model=Token,
)
def login(
    user: UserLogin,
    db: Session = Depends(get_db),
):
    
    db_user = (
        db.query(User)
        .filter(User.email == user.email)
        .first()
    )

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    
    if not verify_password(
        user.password,
        db_user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    
    access_token = create_access_token(
        {
            "sub": db_user.email,
            "user_id": db_user.id,
            "role": db_user.role,
            "organization_id": db_user.organization_id,
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }




@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user