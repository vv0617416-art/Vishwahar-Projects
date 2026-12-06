from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.organization import Organization
from app.models.user import User
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)


@router.post("/", response_model=OrganizationResponse)
def create_organization(
    organization: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    db_organization = Organization(
        organization_name=organization.organization_name,
        subscription_plan=organization.subscription_plan,
    )

    db.add(db_organization)
    db.commit()
    db.refresh(db_organization)

    return db_organization


@router.get("/", response_model=list[OrganizationResponse])
def get_organizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Organization).all()


@router.get("/{organization_id}", response_model=OrganizationResponse)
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
            status_code=404,
            detail="Organization not found",
        )

    return organization


@router.put("/{organization_id}", response_model=OrganizationResponse)
def update_organization(
    organization_id: int,
    organization: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    db_organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if not db_organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    db_organization.organization_name = organization.organization_name
    db_organization.subscription_plan = organization.subscription_plan

    db.commit()
    db.refresh(db_organization)

    return db_organization


@router.delete("/{organization_id}")
def delete_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    db_organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if not db_organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    db.delete(db_organization)
    db.commit()

    return {
        "message": "Organization deleted successfully"
    }