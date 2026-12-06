import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parents[3]
load_dotenv(ROOT_DIR / ".env", override=True)
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://127.0.0.1:8001").rstrip("/")

if not SECRET_KEY:
    raise RuntimeError("SECRET_KEY is missing from root .env")

bearer_scheme = HTTPBearer()


class CurrentUser(BaseModel):
    id: int
    role: str
    team_member_ids: list[int] = Field(default_factory=list)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> CurrentUser:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        role = payload.get("role")
        if user_id is None or role is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        user_id = int(user_id)
        role = str(role)
        headers = {"Authorization": f"Bearer {token}"}
        # Ask Auth Service to validate the account and token blacklist on every request.
        try:
            profile_response = httpx.get(
                f"{AUTH_SERVICE_URL}/auth/me", headers=headers, timeout=4.0
            )
            profile_response.raise_for_status()
            profile = profile_response.json()
            user_id = int(profile["id"])
            role = str(profile["role"])
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code in (401, 403):
                raise HTTPException(
                    status_code=exc.response.status_code,
                    detail="Authentication token is invalid, revoked, or inactive",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Auth Service could not validate the session.",
            )
        except (httpx.HTTPError, ValueError, KeyError, TypeError):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Auth Service is unavailable; session could not be verified.",
            )

        team_member_ids: list[int] = []
        if role == "Sales Manager":
            try:
                response = httpx.get(
                    f"{AUTH_SERVICE_URL}/team/members",
                    headers=headers,
                    timeout=4.0,
                )
                response.raise_for_status()
                members = response.json()
                team_member_ids = [int(member["id"]) for member in members]
            except httpx.HTTPStatusError as exc:
                if exc.response.status_code in (401, 403):
                    raise HTTPException(
                        status_code=exc.response.status_code,
                        detail="Not authorized to view team membership",
                    )
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Unable to verify team membership.",
                )
            except (httpx.HTTPError, ValueError, KeyError, TypeError):
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Unable to verify team membership. Ensure Auth Service is running.",
                )
        return CurrentUser(id=user_id, role=role, team_member_ids=team_member_ids)
    except HTTPException:
        raise
    except (JWTError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
