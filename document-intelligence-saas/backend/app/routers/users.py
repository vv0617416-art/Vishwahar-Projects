from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.user import AdminUserCreateRequest, UserResponse
from app.services.user_service import create_user, list_users

router = APIRouter(prefix="/users", tags=["Users"])


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


@router.post("", response_model=UserResponse, status_code=201)
def create_user_endpoint(
    request: AdminUserCreateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin),
):
    try:
        return create_user(
            db=db,
            full_name=request.full_name,
            email=str(request.email).lower(),
            password=request.password,
            role=request.role,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc



@router.get("", response_model=list[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin),
):
    return list_users(db)
