from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, get_current_user
from app.models.organization import Organization
from app.models.user import User
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationResponse,
    OrganizationUpdate,
)

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)


# =========================================================
# CREATE ORGANIZATION
# =========================================================
@router.post(
    "/",
    response_model=OrganizationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_organization(
    data: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    organization = Organization(
        name=data.name,
        owner_id=current_user.id,
    )

    db.add(organization)
    db.commit()
    db.refresh(organization)

    return organization


# =========================================================
# GET ORGANIZATIONS
# =========================================================
@router.get(
    "/",
    response_model=list[OrganizationResponse],
)
def get_organizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Platform Admin can see all organizations
    if current_user.role == "platform_admin":
        return (
            db.query(Organization)
            .order_by(Organization.id.desc())
            .all()
        )

    # Other users can see only their own organizations
    return (
        db.query(Organization)
        .filter(
            Organization.owner_id == current_user.id
        )
        .order_by(Organization.id.desc())
        .all()
    )


# =========================================================
# GET ORGANIZATION BY ID
# =========================================================
@router.get(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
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

    # Admin can view any organization
    if current_user.role == "platform_admin":
        return organization

    # Other users can view only their own organization
    if organization.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this organization",
        )

    return organization


# =========================================================
# UPDATE ORGANIZATION
# =========================================================
@router.put(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def update_organization(
    organization_id: int,
    data: OrganizationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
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

    # Admin can update any organization
    # Owner can update their own organization
    if (
        current_user.role != "platform_admin"
        and organization.owner_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to update this organization",
        )

    organization.name = data.name

    db.commit()
    db.refresh(organization)

    return organization


# =========================================================
# DELETE ORGANIZATION
# =========================================================
@router.delete(
    "/{organization_id}",
)
def delete_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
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

    # Admin can delete any organization
    # Owner can delete their own organization
    if (
        current_user.role != "platform_admin"
        and organization.owner_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this organization",
        )

    db.delete(organization)
    db.commit()

    return {
        "message": "Organization deleted successfully"
    }