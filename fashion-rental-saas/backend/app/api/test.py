from fastapi import APIRouter
from fastapi import Depends

from app.core.dependencies import (
    get_current_user
)

router = APIRouter(
    prefix="/test",
    tags=["Test"]
)

@router.get("/me")
def me(
    current_user = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role
    }