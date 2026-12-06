from fastapi import APIRouter, Depends, Query, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.activity import (
    ActivityCreate,
    ActivityResponse,
    ActivityUpdate,
)
from app.services.activity_service import (
    create_activity,
    delete_activity,
    list_activities,
    update_activity,
)

router = APIRouter(prefix="/activities", tags=["Activities"])

bearer_scheme = HTTPBearer()


@router.post(
    "/",
    response_model=ActivityResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_activity_endpoint(
    data: ActivityCreate,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return create_activity(
        data=data,
        user_id=user_id,
        token=credentials.credentials,
        db=db,
    )


@router.get("/", response_model=list[ActivityResponse])
def list_activities_endpoint(
    customer_id: int = Query(..., gt=0),
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return list_activities(
        customer_id=customer_id,
        user_id=user_id,
        token=credentials.credentials,
        db=db,
    )


@router.put("/{activity_id}", response_model=ActivityResponse)
def update_activity_endpoint(
    activity_id: int,
    data: ActivityUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return update_activity(
        activity_id=activity_id,
        data=data,
        user_id=user_id,
        db=db,
    )


@router.delete("/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_activity_endpoint(
    activity_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    delete_activity(
        activity_id=activity_id,
        user_id=user_id,
        db=db,
    )