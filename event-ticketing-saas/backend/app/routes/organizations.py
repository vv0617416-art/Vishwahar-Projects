from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.organization import Organization
from app.models.user import User

from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    OrganizationResponse
)
from app.core.deps import get_super_admin

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"]
)


@router.post(
    "/",
    response_model=OrganizationResponse
)
def create_organization(
    organization: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    existing = (
        db.query(Organization)
        .filter(
            Organization.organization_name ==
            organization.organization_name
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Organization already exists"
        )

    new_organization = Organization(
        organization_name=organization.organization_name,
        subscription_plan=organization.subscription_plan
    )

    db.add(new_organization)
    db.commit()
    db.refresh(new_organization)

    return new_organization
@router.get(
    "/",
    response_model=list[OrganizationResponse]
)
def get_organizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    return db.query(
        Organization
    ).all()
    
@router.get(
    "/{organization_id}",
    response_model=OrganizationResponse
)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

    organization = (
        db.query(Organization)
        .filter(
            Organization.id == organization_id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    return organization
@router.put(
    "/{organization_id}",
    response_model=OrganizationResponse
)
def update_organization(
    organization_id: int,
    organization: OrganizationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin)
):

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
    current_user: User = Depends(get_super_admin)
):

    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    db.delete(organization)
    db.commit()

    return {
        "message": "Organization deleted successfully"
    }