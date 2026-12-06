
import httpx

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from core.config import AUTH_SERVICE_URL
from schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])
bearer_scheme = HTTPBearer(auto_error=False)


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest):
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                f"{AUTH_SERVICE_URL.rstrip('/')}/auth/login",
                json=data.model_dump(),
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=response.json(),
            )

        return response.json()

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Auth service is unavailable",
        ) from exc


@router.post("/register", response_model=UserResponse, status_code=201)
async def register(data: RegisterRequest):
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                f"{AUTH_SERVICE_URL.rstrip('/')}/auth/register",
                json=data.model_dump(),
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=response.json(),
            )

        return response.json()

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Auth service is unavailable",
        ) from exc


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Bearer token is required",
        )

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(
                f"{AUTH_SERVICE_URL.rstrip('/')}/auth/me",
                headers={
                    "Authorization": (
                        f"{credentials.scheme} {credentials.credentials}"
                    )
                },
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=response.json(),
            )

        return response.json()

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Auth service is unavailable",
        ) from exc
