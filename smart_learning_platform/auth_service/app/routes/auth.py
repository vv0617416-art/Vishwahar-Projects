
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.core.dependencies import (
    get_current_user,
    require_role
)
from app.models.user import User

from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    ProfileUpdate
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# REGISTER
@router.post("/register", response_model=UserResponse)
def register(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password=hash_password(user_data.password),
        role=user_data.role
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# LOGIN
@router.post("/login", response_model=TokenResponse)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "role": user.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


# GET CURRENT USER PROFILE
@router.get("/me", response_model=UserResponse)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


# UPDATE PROFILE
@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_user.name = profile_data.name

    db.commit()
    db.refresh(current_user)

    return current_user


# ANALYTICS - USER SUMMARY (ADMIN ONLY)
@router.get("/users/summary")
def get_users_summary(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    total_users = db.query(User).count()

    total_students = db.query(User).filter(
        User.role == "Student"
    ).count()

    total_instructors = db.query(User).filter(
        User.role == "Instructor"
    ).count()

    return {
        "total_users": total_users,
        "total_students": total_students,
        "total_instructors": total_instructors
    }

# GET ALL USERS (ADMIN ONLY)
@router.get("/users/", response_model=list[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    users = db.query(User).order_by(
        User.id.desc()
    ).all()

    return users
