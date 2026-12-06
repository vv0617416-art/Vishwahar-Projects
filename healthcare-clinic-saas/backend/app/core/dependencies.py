from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from fastapi.security import HTTPAuthorizationCredentials

from jose import jwt, JWTError

from app.core.config import settings

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        return payload

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid Token"
        )


def require_admin(
    user=Depends(get_current_user)
):
    if user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return user


def require_doctor(
    user=Depends(get_current_user)
):
    if user["role"] != "doctor":
        raise HTTPException(
            status_code=403,
            detail="Doctor access required"
        )

    return user


def require_patient(
    user=Depends(get_current_user)
):
    if user["role"] != "patient":
        raise HTTPException(
            status_code=403,
            detail="Patient access required"
        )

    return user