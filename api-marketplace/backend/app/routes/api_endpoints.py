from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.api_endpoint import APIEndpoint
from app.models.api_version import APIVersion
from app.models.organization import Organization
from app.models.user import User
from app.schemas.api_endpoint import (
    APIEndpointCreate,
    APIEndpointUpdate,
    APIEndpointResponse,
)


router = APIRouter(
    prefix="/api-versions/{api_version_id}/endpoints",
    tags=["API Endpoints"],
)


def get_provider_version(
    api_version_id: int,
    db: Session,
    current_user: User,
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

    api_version = (
        db.query(APIVersion)
        .join(API, API.id == APIVersion.api_id)
        .filter(
            APIVersion.id == api_version_id,
            API.organization_id == organization.id,
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API version not found",
        )

    return api_version


@router.post(
    "/",
    response_model=APIEndpointResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_endpoint(
    api_version_id: int,
    request: APIEndpointCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api_version = get_provider_version(
        api_version_id,
        db,
        current_user,
    )

    existing_endpoint = (
        db.query(APIEndpoint)
        .filter(
            APIEndpoint.api_version_id == api_version.id,
            APIEndpoint.method == request.method.upper(),
            APIEndpoint.path == request.path,
        )
        .first()
    )

    if existing_endpoint:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Endpoint already exists",
        )

    endpoint = APIEndpoint(
        api_version_id=api_version.id,
        method=request.method.upper(),
        path=request.path,
        description=request.description,
        authentication_required=request.authentication_required,
    )

    db.add(endpoint)
    db.commit()
    db.refresh(endpoint)

    return endpoint


@router.get(
    "/",
    response_model=list[APIEndpointResponse],
)
def get_endpoints(
    api_version_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api_version = get_provider_version(
        api_version_id,
        db,
        current_user,
    )

    return (
        db.query(APIEndpoint)
        .filter(APIEndpoint.api_version_id == api_version.id)
        .all()
    )


@router.get(
    "/{endpoint_id}",
    response_model=APIEndpointResponse,
)
def get_endpoint(
    api_version_id: int,
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api_version = get_provider_version(
        api_version_id,
        db,
        current_user,
    )

    endpoint = (
        db.query(APIEndpoint)
        .filter(
            APIEndpoint.id == endpoint_id,
            APIEndpoint.api_version_id == api_version.id,
        )
        .first()
    )

    if not endpoint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found",
        )

    return endpoint


@router.put(
    "/{endpoint_id}",
    response_model=APIEndpointResponse,
)
def update_endpoint(
    api_version_id: int,
    endpoint_id: int,
    request: APIEndpointUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api_version = get_provider_version(
        api_version_id,
        db,
        current_user,
    )

    endpoint = (
        db.query(APIEndpoint)
        .filter(
            APIEndpoint.id == endpoint_id,
            APIEndpoint.api_version_id == api_version.id,
        )
        .first()
    )

    if not endpoint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found",
        )

    if request.method is not None:
        endpoint.method = request.method.upper()

    if request.path is not None:
        endpoint.path = request.path

    if request.description is not None:
        endpoint.description = request.description

    if request.authentication_required is not None:
        endpoint.authentication_required = request.authentication_required

    db.commit()
    db.refresh(endpoint)

    return endpoint


@router.delete(
    "/{endpoint_id}",
)
def delete_endpoint(
    api_version_id: int,
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api_version = get_provider_version(
        api_version_id,
        db,
        current_user,
    )

    endpoint = (
        db.query(APIEndpoint)
        .filter(
            APIEndpoint.id == endpoint_id,
            APIEndpoint.api_version_id == api_version.id,
        )
        .first()
    )

    if not endpoint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Endpoint not found",
        )

    db.delete(endpoint)
    db.commit()

    return {
        "message": "Endpoint deleted successfully"
    }