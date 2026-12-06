from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.organization import Organization
from app.models.user import User

from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    OrganizationResponse,
)

from app.core.dependencies import admin_only

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)



@router.post(
    "",
    response_model=OrganizationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_organization(
    data: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
):

    existing = (
        db.query(Organization)
        .filter(
            Organization.organization_name == data.organization_name
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Organization already exists",
        )

    organization = Organization(
        organization_name=data.organization_name,
        email=data.email,
        phone=data.phone,
        address=data.address,
    )

    db.add(organization)
    db.commit()
    db.refresh(organization)

    return organization




@router.get(
    "",
    response_model=List[OrganizationResponse],
)
def get_organizations(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
):

    return db.query(Organization).all()




@router.get(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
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
            detail="Organization not found",
        )

    return organization




@router.put(
    "/{organization_id}",
    response_model=OrganizationResponse,
)
def update_organization(
    organization_id: int,
    data: OrganizationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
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
            detail="Organization not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(organization, key, value)

    db.commit()
    db.refresh(organization)

    return organization



@router.delete(
    "/{organization_id}",
    status_code=status.HTTP_200_OK,
)
def delete_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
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
            detail="Organization not found",
        )

    db.delete(organization)
    db.commit()

    return {
        "message": "Organization deleted successfully"
    }