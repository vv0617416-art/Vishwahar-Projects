from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_roles
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import AdminUserUpdate, UserResponse

router = APIRouter(
    prefix="/admin/users",
    tags=["Admin - User Management"],
)


@router.get("/", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("Admin")),
):
    return db.query(User).order_by(User.id).all()


@router.patch("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    data: AdminUserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("Admin")),
):
    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    changes = data.model_dump(exclude_unset=True)

    if "role" in changes and changes["role"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Role cannot be null",
        )

    if "is_active" in changes and changes["is_active"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="is_active cannot be null",
        )

    new_role = changes.get("role", user.role)
    new_manager_id = changes.get("manager_id", user.manager_id)
    if new_role != "Sales Representative" and "role" in changes and "manager_id" not in changes:
        new_manager_id = None
        changes["manager_id"] = None

    if user.id == admin.id and (
        new_role != "Admin" or changes.get("is_active") is False
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot remove or deactivate your own Admin access",
        )

    if new_role == "Sales Representative":
        if new_manager_id is not None:
            manager = db.query(User).filter(
                User.id == new_manager_id,
                User.role == "Sales Manager",
                User.is_active.is_(True),
            ).first()

            if manager is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="manager_id must refer to an active Sales Manager",
                )
    elif new_manager_id is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only Sales Representatives can be assigned to a manager",
        )

    for field, value in changes.items():
        setattr(user, field, value)

    try:
        db.commit()
        db.refresh(user)
        return user
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user",
        )
