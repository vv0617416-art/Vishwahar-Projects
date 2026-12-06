from fastapi import APIRouter, Depends

from app.core.security import get_current_user, check_role

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/me")
def get_my_profile(
    current_user=Depends(get_current_user)
):
    return current_user


@router.get("/client-only")
def client_only(
    current_user=Depends(get_current_user)
):
    return check_role("client", current_user)