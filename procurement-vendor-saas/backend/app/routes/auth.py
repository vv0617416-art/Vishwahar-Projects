
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.db.database import get_db
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

ALLOWED_PUBLIC_ROLES = {"vendor"}


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db),
):
    if data.role not in ALLOWED_PUBLIC_ROLES:
        raise HTTPException(
            status_code=403,
            detail="This role can only be assigned by an administrator",
        )

    if not data.company_name or not data.company_name.strip():
        raise HTTPException(
            status_code=422,
            detail="Company name is required for vendor registration",
        )

    if not data.contact_name or not data.contact_name.strip():
        raise HTTPException(
            status_code=422,
            detail="Contact name is required for vendor registration",
        )

    existing_user = db.query(User).filter(
        User.email == data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered",
        )

    if data.tax_id and db.query(Vendor).filter(
        Vendor.tax_id == data.tax_id
    ).first():
        raise HTTPException(
            status_code=409,
            detail="Tax ID is already registered",
        )

    user = User(
        full_name=data.full_name,
        email=str(data.email),
        hashed_password=hash_password(data.password),
        role="vendor",
    )

    db.add(user)
    db.flush()

    vendor = Vendor(
        user_id=user.id,
        company_name=data.company_name.strip(),
        contact_name=data.contact_name.strip(),
        phone=data.phone,
        tax_id=data.tax_id,
        verification_status="pending",
    )

    db.add(vendor)

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed",
        )

    return user


@router.post("/login", response_model=TokenResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user or not verify_password(
        data.password, user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="This account is inactive",
        )

    token = create_access_token(user.id, user.role)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user
