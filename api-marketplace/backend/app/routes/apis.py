from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.organization import Organization
from app.models.user import User
from app.schemas.api import APICreate, APIUpdate, APIResponse
from app.models.api_version import APIVersion
from app.models.api_endpoint import APIEndpoint
from app.models.api_plan import APIPlan


router = APIRouter(
    prefix="/apis",
    tags=["APIs"],
)


# ============================================================
# Developer Marketplace
# ============================================================

@router.get(
    "/marketplace",
    response_model=list[APIResponse],
)
def get_marketplace_apis(
    category: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    query = (
        db.query(API)
        .filter(API.status == "PUBLISHED")
    )

    if category:
        query = query.filter(API.category == category)

    return query.all()


# ============================================================
# Admin API Review List
# ============================================================

@router.get(
    "/admin/review",
    response_model=list[APIResponse],
)
def get_apis_for_review(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("platform_admin")),
):
    return (
        db.query(API)
        .filter(
            API.status.in_(["SUBMITTED", "ADMIN_REVIEW"])
        )
        .all()
    )


# ============================================================
# Create API
# ============================================================

@router.post(
    "/",
    response_model=APIResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_api(
    request: APICreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    existing_api = (
        db.query(API)
        .filter(API.slug == request.slug)
        .first()
    )

    if existing_api:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="API slug already exists",
        )

    api = API(
        organization_id=organization.id,
        name=request.name,
        slug=request.slug,
        description=request.description,
        category=request.category,
        status="DRAFT",
    )

    db.add(api)
    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Get Provider APIs
# ============================================================

@router.get(
    "/",
    response_model=list[APIResponse],
)
def get_apis(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
        .first()
    )

    if not organization:
        return []

    return (
        db.query(API)
        .filter(API.organization_id == organization.id)
        .all()
    )


# ============================================================
# Get Single API
# ============================================================

@router.get(
    "/{api_id}",
    response_model=APIResponse,
)
def get_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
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
# Update API
# ============================================================

@router.put(
    "/{api_id}",
    response_model=APIResponse,
)
def update_api(
    api_id: int,
    request: APIUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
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

    if request.name is not None:
        api.name = request.name

    if request.slug is not None:
        existing_api = (
            db.query(API)
            .filter(
                API.slug == request.slug,
                API.id != api_id,
            )
            .first()
        )

        if existing_api:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="API slug already exists",
            )

        api.slug = request.slug

    if request.description is not None:
        api.description = request.description

    if request.category is not None:
        api.category = request.category

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Delete API
# ============================================================

@router.delete(
    "/{api_id}",
)
def delete_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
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

    db.delete(api)
    db.commit()

    return {
        "message": "API deleted successfully"
    }


# ============================================================
# Submit API
# DRAFT -> SUBMITTED
# ============================================================

@router.post(
    "/{api_id}/submit",
    response_model=APIResponse,
)
def submit_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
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

    if api.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only DRAFT APIs can be submitted",
        )

    api.status = "SUBMITTED"

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Move API to Admin Review
# SUBMITTED -> ADMIN_REVIEW
# ============================================================

@router.post(
    "/{api_id}/review",
    response_model=APIResponse,
)
def review_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("platform_admin")),
):
    api = (
        db.query(API)
        .filter(API.id == api_id)
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    if api.status != "SUBMITTED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only SUBMITTED APIs can enter admin review",
        )

    api.status = "ADMIN_REVIEW"

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Approve API
# ADMIN_REVIEW -> APPROVED
# ============================================================

@router.post(
    "/{api_id}/approve",
    response_model=APIResponse,
)
def approve_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("platform_admin")),
):
    api = (
        db.query(API)
        .filter(API.id == api_id)
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    if api.status != "ADMIN_REVIEW":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only APIs under ADMIN_REVIEW can be approved",
        )

    api.status = "APPROVED"

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Reject API
# ADMIN_REVIEW -> DRAFT
# ============================================================

@router.post(
    "/{api_id}/reject",
    response_model=APIResponse,
)
def reject_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("platform_admin")),
):
    api = (
        db.query(API)
        .filter(API.id == api_id)
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    if api.status != "ADMIN_REVIEW":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only APIs under ADMIN_REVIEW can be rejected",
        )

    api.status = "DRAFT"

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# Publish API
# APPROVED -> PUBLISHED
# ============================================================

@router.post(
    "/{api_id}/publish",
    response_model=APIResponse,
)
def publish_api(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    organization = (
        db.query(Organization)
        .filter(Organization.owner_id == current_user.id)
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

    if api.status != "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only APPROVED APIs can be published",
        )

    api.status = "PUBLISHED"

    db.commit()
    db.refresh(api)

    return api


# ============================================================
# API Documentation
# ============================================================

@router.get(
    "/{api_id}/documentation",
)
def get_api_documentation(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    api = (
        db.query(API)
        .filter(
            API.id == api_id,
            API.status == "PUBLISHED",
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published API not found",
        )

    versions = (
        db.query(APIVersion)
        .filter(
            APIVersion.api_id == api.id
        )
        .all()
    )

    plans = (
        db.query(APIPlan)
        .filter(
            APIPlan.api_id == api.id,
            APIPlan.is_active == True,
        )
        .all()
    )

    version_data = []

    for version in versions:
        endpoints = (
            db.query(APIEndpoint)
            .filter(
                APIEndpoint.api_version_id == version.id
            )
            .all()
        )

        endpoint_data = []

        for endpoint in endpoints:
            endpoint_data.append(
                {
                    "id": endpoint.id,
                    "method": endpoint.method,
                    "path": endpoint.path,
                    "description": endpoint.description,
                    "authentication_required": (
                        endpoint.authentication_required
                    ),
                }
            )

        version_data.append(
            {
                "id": version.id,
                "version": version.version,
                "base_url": version.base_url,
                "status": version.status,
                "endpoints": endpoint_data,
            }
        )

    plan_data = []

    for plan in plans:
        plan_data.append(
            {
                "id": plan.id,
                "name": plan.name,
                "price": plan.price,
                "requests_per_month": plan.requests_per_month,
                "requests_per_minute": plan.requests_per_minute,
                "is_active": plan.is_active,
            }
        )

    return {
        "id": api.id,
        "name": api.name,
        "slug": api.slug,
        "description": api.description,
        "category": api.category,
        "status": api.status,
        "versions": version_data,
        "plans": plan_data,
    }