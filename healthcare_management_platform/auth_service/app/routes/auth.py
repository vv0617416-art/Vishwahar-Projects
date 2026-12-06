
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.core.dependencies import get_current_user, require_role

from app.models.user import User, UserRole

from app.schemas.user import (
    UserRegister,
    UserLogin,
    DoctorAccountCreate,
    UserResponse,
    TokenResponse
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# Patient Registration
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        phone=user_data.phone,
        hashed_password=hash_password(user_data.password),
        role=UserRole.PATIENT
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# Admin Creates Doctor Account
@router.post(
    "/doctors",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_doctor_account(
    doctor_data: DoctorAccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.ADMIN)
    )
):
    existing_user = db.query(User).filter(
        User.email == doctor_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_doctor = User(
        full_name=doctor_data.full_name,
        email=doctor_data.email,
        phone=doctor_data.phone,
        hashed_password=hash_password(doctor_data.password),
        role=UserRole.DOCTOR,
        is_active=True
    )

    db.add(new_doctor)
    db.commit()
    db.refresh(new_doctor)

    return new_doctor


# Admin Gets All Patients
@router.get(
    "/patients",
    response_model=list[UserResponse]
)
def get_all_patients(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(UserRole.ADMIN)
    )
):
    patients = db.query(User).filter(
        User.role == UserRole.PATIENT
    ).order_by(User.id.desc()).all()

    return patients


# Login
@router.post(
    "/login",
    response_model=TokenResponse
)
def login_user(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="User account is inactive"
        )

    access_token = create_access_token(
        {
            "sub": str(user.id),
            "role": user.role.value
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


# Get Logged-in User
@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user
