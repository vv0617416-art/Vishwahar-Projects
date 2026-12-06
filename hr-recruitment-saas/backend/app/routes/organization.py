from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.organization import Organization
from app.models.user import User

from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    OrganizationResponse,
)

from app.core.dependencies import require_role


router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)




@router.post(
    "/",
    response_model=OrganizationResponse,
)
def create_organization(
    organization: OrganizationCreate,
    db: Session = Depends(get_db),
):
    existing_organization = (
        db.query(Organization)
        .filter(
            Organization.company_name
            == organization.company_name
        )
        .first()
    )

    if existing_organization:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization already exists",
        )

    new_organization = Organization(
        company_name=organization.company_name
    )

    db.add(new_organization)
    db.commit()
    db.refresh(new_organization)

    return new_organization




@router.get(
    "/",
    response_model=list[OrganizationResponse],
)
def get_all_organizations(
    db: Session = Depends(get_db),
):
    return db.query(Organization).all()




@router.get(
    "/my-organization",
    response_model=OrganizationResponse,
)
def get_my_organization(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "company_admin",
            "recruiter",
            "hr_manager",
        )
    ),
):
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not assigned to any organization",
        )

    organization = (
        db.query(Organization)
        .filter(
            Organization.id
            == current_user.organization_id
        )
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    return organization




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

    return organization




@router.put(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def update_organization(
    organization_id: int,
    organization_data: OrganizationUpdate,
    db: Session = Depends(get_db),
):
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

    update_data = organization_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(organization, key, value)

    db.commit()
    db.refresh(organization)

    return organization