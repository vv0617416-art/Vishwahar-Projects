from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.api_plan import APIPlan
from app.models.organization import Organization
from app.models.user import User
from app.schemas.api_plan import (
    APIPlanCreate,
    APIPlanUpdate,
    APIPlanResponse,
)


router = APIRouter(
    prefix="/apis/{api_id}/plans",
    tags=["API Plans"],
)


def get_provider_api(
    api_id: int,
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


@router.post(
    "/",
    response_model=APIPlanResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_plan(
    api_id: int,
    request: APIPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api = get_provider_api(api_id, db, current_user)

    plan = APIPlan(
        api_id=api.id,
        name=request.name,
        price=request.price,
        requests_per_month=request.requests_per_month,
        requests_per_minute=request.requests_per_minute,
        is_active=True,
    )

    db.add(plan)
    db.commit()
    db.refresh(plan)

    return plan


@router.get(
    "/",
    response_model=list[APIPlanResponse],
)
def get_plans(
    api_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api = get_provider_api(api_id, db, current_user)

    return (
        db.query(APIPlan)
        .filter(APIPlan.api_id == api.id)
        .all()
    )


@router.get(
    "/{plan_id}",
    response_model=APIPlanResponse,
)
def get_plan(
    api_id: int,
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api = get_provider_api(api_id, db, current_user)

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == plan_id,
            APIPlan.api_id == api.id,
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API plan not found",
        )

    return plan


@router.put(
    "/{plan_id}",
    response_model=APIPlanResponse,
)
def update_plan(
    api_id: int,
    plan_id: int,
    request: APIPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api = get_provider_api(api_id, db, current_user)

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == plan_id,
            APIPlan.api_id == api.id,
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API plan not found",
        )

    if request.name is not None:
        plan.name = request.name

    if request.price is not None:
        plan.price = request.price

    if request.requests_per_month is not None:
        plan.requests_per_month = request.requests_per_month

    if request.requests_per_minute is not None:
        plan.requests_per_minute = request.requests_per_minute

    if request.is_active is not None:
        plan.is_active = request.is_active

    db.commit()
    db.refresh(plan)

    return plan


@router.delete(
    "/{plan_id}",
)
def delete_plan(
    api_id: int,
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("api_provider")),
):
    api = get_provider_api(api_id, db, current_user)

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == plan_id,
            APIPlan.api_id == api.id,
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API plan not found",
        )

    db.delete(plan)
    db.commit()

    return {
        "message": "API plan deleted successfully"
    }