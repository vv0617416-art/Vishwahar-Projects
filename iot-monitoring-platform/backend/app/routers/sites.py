from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.organization import Organization
from app.models.site import Site
from app.schemas.site import SiteCreate, SiteUpdate, SiteResponse


router = APIRouter(
    prefix="/sites",
    tags=["Sites"],
)


@router.post(
    "/",
    response_model=SiteResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_site(
    site_data: SiteCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == site_data.organization_id,
            Organization.is_active.is_(True),
        )
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active organization not found",
        )

    site = Site(**site_data.model_dump())
    db.add(site)
    db.commit()
    db.refresh(site)

    return site


@router.get("/", response_model=list[SiteResponse])
def list_sites(
    skip: int = 0,
    limit: int = 20,
    organization_id: int | None = None,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    if skip < 0 or limit < 1 or limit > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="skip must be non-negative and limit must be between 1 and 100",
        )

    query = db.query(Site)

    if organization_id is not None:
        query = query.filter(Site.organization_id == organization_id)

    return (
        query.order_by(Site.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{site_id}", response_model=SiteResponse)
def get_site(
    site_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    site = db.query(Site).filter(Site.id == site_id).first()

    if site is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Site not found",
        )

    return site


@router.patch("/{site_id}", response_model=SiteResponse)
def update_site(
    site_id: int,
    site_data: SiteUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    site = db.query(Site).filter(Site.id == site_id).first()

    if site is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Site not found",
        )

    updates = site_data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(site, field, value)

    db.commit()
    db.refresh(site)

    return site


@router.delete("/{site_id}")
def delete_site(
    site_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    site = db.query(Site).filter(Site.id == site_id).first()

    if site is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Site not found",
        )

    if site.devices:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a site that contains devices",
        )

    db.delete(site)
    db.commit()

    return {"message": "Site deleted successfully"}