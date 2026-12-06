from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.api_version import APIVersion
from app.models.organization import Organization
from app.models.user import User
from app.schemas.api_version import (
    APIVersionCreate,
    APIVersionUpdate,
    APIVersionResponse,
)


router = APIRouter(
    prefix="/apis/{api_id}/versions",
    tags=["API Versions"],
)


# ============================================================
# Helper: Get Provider API
# ============================================================

def get_provider_api(
    api_id: int,
    db: Session,
    current_user: User,
):
    organization = (
        db.query(Organization)
        .filter(
            Organization.owner_id == current_user.id
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    api = (
        db.query(API)
        .filter(
            API.id == api_id,
            API.organization_id == organization.id,
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    return api


# ============================================================
# Create API Version
# ============================================================

@router.post(
    "/",
    response_model=APIVersionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_api_version(
    api_id: int,
    request: APIVersionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    existing_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.api_id == api.id,
            APIVersion.version == request.version,
        )
        .first()
    )

    if existing_version:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="API version already exists",
        )

    api_version = APIVersion(
        api_id=api.id,
        version=request.version,
        base_url=request.base_url,
        status="ACTIVE",
    )

    db.add(api_version)
    db.commit()
    db.refresh(api_version)

    return api_version


# ============================================================
# Get All API Versions
# ============================================================

@router.get(
    "/",
    response_model=list[APIVersionResponse],
)
def get_api_versions(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    return (
        db.query(APIVersion)
        .filter(
            APIVersion.api_id == api.id
        )
        .all()
    )


# ============================================================
# Get Single API Version
# ============================================================

@router.get(
    "/{version_id}",
    response_model=APIVersionResponse,
)
def get_api_version(
    api_id: int,
    version_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    api_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.id == version_id,
            APIVersion.api_id == api.id,
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API version not found",
        )

    return api_version


# ============================================================
# Update API Version
# ============================================================

@router.put(
    "/{version_id}",
    response_model=APIVersionResponse,
)
def update_api_version(
    api_id: int,
    version_id: int,
    request: APIVersionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    api_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.id == version_id,
            APIVersion.api_id == api.id,
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API version not found",
        )

    # Update version name
    if request.version is not None:

        existing_version = (
            db.query(APIVersion)
            .filter(
                APIVersion.api_id == api.id,
                APIVersion.version == request.version,
                APIVersion.id != version_id,
            )
            .first()
        )

        if existing_version:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="API version already exists",
            )

        api_version.version = request.version

    # Update base URL
    if request.base_url is not None:
        api_version.base_url = request.base_url

    # Status is intentionally not updated here.
    # Use /deprecate or /retire endpoints.

    db.commit()
    db.refresh(api_version)

    return api_version


# ============================================================
# Deprecate API Version
# ACTIVE -> DEPRECATED
# ============================================================

@router.post(
    "/{version_id}/deprecate",
    response_model=APIVersionResponse,
)
def deprecate_api_version(
    api_id: int,
    version_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    api_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.id == version_id,
            APIVersion.api_id == api.id,
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API version not found",
        )

    if api_version.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only ACTIVE versions can be deprecated",
        )

    api_version.status = "DEPRECATED"

    db.commit()
    db.refresh(api_version)

    return api_version


# ============================================================
# Retire API Version
# DEPRECATED -> RETIRED
# ============================================================

@router.post(
    "/{version_id}/retire",
    response_model=APIVersionResponse,
)
def retire_api_version(
    api_id: int,
    version_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("api_provider")
    ),
):
    api = get_provider_api(
        api_id,
        db,
        current_user,
    )

    api_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.id == version_id,
            APIVersion.api_id == api.id,
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API version not found",
        )

    if api_version.status != "DEPRECATED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only DEPRECATED versions can be retired",
        )

    api_version.status = "RETIRED"

    db.commit()
    db.refresh(api_version)

    return api_version