from fastapi import APIRouter, Depends

from app.core.dependencies import (
    get_current_user,
    require_role
)

from app.models.user import User


router = APIRouter(
    prefix="/users",
    tags=["User Authorization"]
)


@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


@router.get("/admin")
def admin_access(
    current_user: User = Depends(require_role("Admin"))
):

    return {
        "message": "Welcome Admin",
        "user": current_user.email
    }


@router.get("/seller")
def seller_access(
    current_user: User = Depends(require_role("Seller"))
):

    return {
        "message": "Welcome Seller",
        "user": current_user.email
    }


@router.get("/customer")
def customer_access(
    current_user: User = Depends(require_role("Customer"))
):

    return {
        "message": "Welcome Customer",
        "user": current_user.email
    }