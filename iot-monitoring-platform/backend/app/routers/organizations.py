from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.organization import Organization
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    OrganizationResponse,
)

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
    organization_data: OrganizationCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    existing = (
        db.query(Organization)
        .filter(
            (Organization.name == organization_data.name)
            | (Organization.email == organization_data.email)
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Organization name or email already exists",
        )

    organization = Organization(**organization_data.model_dump())
    db.add(organization)
    db.commit()
    db.refresh(organization)

    return organization


@router.get("/", response_model=list[OrganizationResponse])
def list_organizations(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="skip must be non-negative and limit must be between 1 and 100",
        )

    return (
        db.query(Organization)
        .order_by(Organization.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{organization_id}", response_model=OrganizationResponse)
def get_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    return organization


@router.patch("/{organization_id}", response_model=OrganizationResponse)
def update_organization(
    organization_id: int,
    organization_data: OrganizationUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    updates = organization_data.model_dump(exclude_unset=True)

    for field in ("name", "email"):
        if field in updates and updates[field] is not None:
            duplicate = (
                db.query(Organization)
                .filter(
                    getattr(Organization, field) == updates[field],
                    Organization.id != organization_id,
                )
                .first()
            )
            if duplicate:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Organization {field} already exists",
                )

    for field, value in updates.items():
        setattr(organization, field, value)

    db.commit()
    db.refresh(organization)

    return organization


@router.delete("/{organization_id}", response_model=OrganizationResponse)
def deactivate_organization(
    organization_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    organization = (
        db.query(Organization)
        .filter(Organization.id == organization_id)
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    organization.is_active = False
    db.commit()
    db.refresh(organization)

    return organization