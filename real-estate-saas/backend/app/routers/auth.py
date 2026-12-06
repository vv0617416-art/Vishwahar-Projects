from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.schemas.user import (
    UserRegister,
    UserResponse,
    UserLogin,
    Token,
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_role,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(user: UserRegister, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered."
        )

    new_user = User(
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
        phone=user.phone,
        role=user.role,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user



@router.post("/login", response_model=Token)
def login(user: UserLogin, db: Session =Depends(get_db)):

    db_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        db_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={
            "sub": db_user.email,
            "user_id": db_user.id,
            "role": db_user.role,
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me")
def get_profile(
    current_user: dict = Depends(get_current_user)
):
    return current_user


@router.get("/owner-dashboard")
def owner_dashboard(
    current_user: dict = Depends(require_role("owner"))
):
    return {
        "message": "Welcome Property Owner",
        "user": current_user
    }


@router.get("/tenant-dashboard")
def tenant_dashboard(
    current_user: dict = Depends(require_role("tenant"))
):
    return {
        "message": "Welcome Tenant",
        "user": current_user
    }



@router.get("/manager-dashboard")
def manager_dashboard(
    current_user: dict = Depends(require_role("manager"))
):
    return {
        "message": "Welcome Property Manager",
        "user": current_user
    }



@router.get("/admin-dashboard")
def admin_dashboard(
    current_user: dict = Depends(require_role("admin"))
):
    return {
        "message": "Welcome Admin",
        "user": current_user
    }