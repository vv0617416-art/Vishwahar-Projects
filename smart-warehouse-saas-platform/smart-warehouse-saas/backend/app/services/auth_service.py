from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.organization import Organization
from app.models.user import User

from app.schemas.auth import RegisterRequest, LoginRequest

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)


def register_organization(
    data: RegisterRequest,
    db: Session
):

    existing_user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    existing_org = (
        db.query(Organization)
        .filter(Organization.organization_name == data.organization_name)
        .first()
    )

    if existing_org:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization name already taken"
        )

    organization = Organization(
        organization_name=data.organization_name,
        email=data.email,
        phone=""
    )

    db.add(organization)
    db.flush()

    admin_user = User(
        organization_id=organization.id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role="organization_admin"
    )

    db.add(admin_user)
    db.commit()

    db.refresh(organization)
    db.refresh(admin_user)

    return admin_user


def authenticate_user(
    data: LoginRequest,
    db: Session
):

    user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        data.password,
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={
            "sub": str(user.id),
            "organization_id": user.organization_id,
            "role": user.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }