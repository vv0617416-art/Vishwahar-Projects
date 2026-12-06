
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models import Organization, User
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationResponse,
    OrganizationAdminCreate,
    OrganizationAdminResponse,
)
from app.core.deps import require_roles
from app.core.security import hash_password


router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)




@router.post(
    "/",
    response_model=OrganizationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_organization(
    data: OrganizationCreate,
    db: Session = Depends(get_db),
):
    organization = Organization(
        name=data.name,
        address=data.address,
        contact_email=data.contact_email,
    )

    try:
        db.add(organization)
        db.commit()
        db.refresh(organization)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not create organization",
        )

    return organization




@router.get(
    "/",
    response_model=list[OrganizationResponse],
)
def get_organizations(
    db: Session = Depends(get_db),
):
    return (
        db.query(Organization)
        .order_by(Organization.id.desc())
        .all()
    )



@router.get(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
):
    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    return organization




@router.post(
    "/{organization_id}/admins",
    response_model=OrganizationAdminResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_organization_admin(
    organization_id: int,
    data: OrganizationAdminCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("super_admin")
    ),
):
    # Check organization exists
    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    # Check email already exists
    existing_user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create organization admin
    admin = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        role="organization_admin",
        organization_id=organization.id,
        is_active=True,
    )

    try:
        db.add(admin)
        db.commit()
        db.refresh(admin)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not create organization admin",
        )

    return admin