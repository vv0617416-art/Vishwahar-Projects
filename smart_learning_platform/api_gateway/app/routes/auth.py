
from fastapi import APIRouter, Request, Depends
from fastapi.security import HTTPBearer

from app.core.config import settings
from app.core.proxy import forward_request

from app.schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
    ProfileUpdate,
    UserSummaryResponse
)


router = APIRouter(
    prefix="/authservice/auth",
    tags=["Authentication Service"]
)

security = HTTPBearer()


# REGISTER
@router.post(
    "/register",
    response_model=UserResponse
)
async def register(
    user_data: UserRegister,
    request: Request
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/register"
    )


# LOGIN
@router.post(
    "/login",
    response_model=TokenResponse
)
async def login(
    login_data: UserLogin,
    request: Request
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/login"
    )


# GET CURRENT USER PROFILE
@router.get(
    "/me",
    response_model=UserResponse
)
async def get_profile(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/me"
    )


# UPDATE PROFILE
@router.put(
    "/profile",
    response_model=UserResponse
)
async def update_profile(
    profile_data: ProfileUpdate,
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/profile"
    )


# ANALYTICS - USER SUMMARY (ADMIN ONLY)
@router.get(
    "/users/summary",
    response_model=UserSummaryResponse
)
async def get_users_summary(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/users/summary"
    )


# GET ALL USERS (ADMIN ONLY)
@router.get(
    "/users/",
    response_model=list[UserResponse]
)
async def get_all_users(
    request: Request,
    credentials=Depends(security)
):
    return await forward_request(
        request,
        settings.AUTH_SERVICE_URL,
        "/auth/users/"
    )
