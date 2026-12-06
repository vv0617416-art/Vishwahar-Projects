from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserOut
from app.core.deps import require_instructor

router = APIRouter(prefix="/instructor", tags=["Instructor"])

VALID_ROLES = {"student", "instructor"}


@router.get("/users", response_model=List[UserOut])
def all_users(
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    """Instructor: all users list ."""
    return db.query(User).filter(User.role.in_(["student", "instructor"])).all()


@router.put("/users/{user_id}/deactivate", response_model=UserOut)
def deactivate_user(
    user_id: int,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    """Instructor: deactivate a student account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    db.commit()
    db.refresh(user)
    return user


@router.put("/users/{user_id}/role", response_model=UserOut)
def change_user_role(
    user_id: int,
    new_role: str,
    db: Session = Depends(get_db),
    instructor: User = Depends(require_instructor),
):
    """Instructor: change a user's role between student and instructor only."""
    if new_role not in VALID_ROLES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid role. Allowed roles: {', '.join(VALID_ROLES)}"
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = new_role
    db.commit()
    db.refresh(user)
    return user
