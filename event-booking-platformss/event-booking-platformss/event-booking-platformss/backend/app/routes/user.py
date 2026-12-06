from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User

from app.utils.dependencies import (
    get_current_user
)

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


# GET CURRENT USER
@router.get("/me")
def get_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


# UPDATE PROFILE
@router.put("/me")
def update_profile(
    updated_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if "name" in updated_data:
        current_user.name = updated_data["name"]

    if "email" in updated_data:
        current_user.email = updated_data["email"]

    db.commit()

    db.refresh(current_user)

    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "role": current_user.role
        }
    }