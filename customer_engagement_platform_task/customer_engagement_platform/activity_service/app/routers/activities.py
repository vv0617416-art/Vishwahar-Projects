from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.activity import (
    ActivityCreate,
    ActivityUpdate,
    ActivityResponse,
)
from app.services.activity_service import (
    create_activity,
    get_activities,
    get_activity,
    update_activity,
)

router = APIRouter(
    prefix="/activities",
    tags=["Activities"],
)


@router.post(
    "/",
    response_model=ActivityResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_activity_endpoint(
    data: ActivityCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_activity(
        data=data,
        owner_id=current_user.id,
        db=db,
    )


@router.get("/")
def list_activities_endpoint(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    activity_type: str | None = Query(
        default=None,
        pattern="^(Call|Meeting|Email|Follow-up)$",
    ),
    activity_status: str | None = Query(
        default=None,
        alias="status",
        pattern="^(Pending|Completed|Cancelled)$",
    ),
    customer_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_activities(
        db=db,
        owner_id=current_user.id,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
        page=page,
        page_size=page_size,
        activity_type=activity_type,
        activity_status=activity_status,
        customer_id=customer_id,
    )


@router.get(
    "/{activity_id}",
    response_model=ActivityResponse,
)
def get_activity_endpoint(
    activity_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_activity(
        activity_id=activity_id,
        owner_id=current_user.id,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
        db=db,
    )


@router.put(
    "/{activity_id}",
    response_model=ActivityResponse,
)
def update_activity_endpoint(
    activity_id: int,
    data: ActivityUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return update_activity(
        activity_id=activity_id,
        data=data,
        owner_id=current_user.id,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
        db=db,
    )
