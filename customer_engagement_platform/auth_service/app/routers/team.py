from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse

router = APIRouter(
    prefix="/team",
    tags=["Team Management"],
)


@router.get("/members", response_model=list[UserResponse])
def get_team_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("Admin", "Sales Manager")
    ),
):
    query = db.query(User).filter(
        User.role == "Sales Representative",
        User.is_active.is_(True),
    )

    if current_user.role == "Sales Manager":
        query = query.filter(User.manager_id == current_user.id)

    return query.order_by(User.id).all()
