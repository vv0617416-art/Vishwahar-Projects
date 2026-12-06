from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.core.security import verify_token


security = HTTPBearer()


# =========================================================
# DATABASE
# =========================================================

def get_database(
    db: Session = Depends(get_db)
):
    return db


# =========================================================
# CURRENT USER
# =========================================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    payload = verify_token(
        credentials.credentials
    )

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = (
        db.query(User)
        .filter(
            User.id == payload["user_id"]
        )
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# =========================================================
# SUPER ADMIN
# =========================================================

def get_super_admin(
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user


# =========================================================
# ORGANIZER
# =========================================================

def get_organizer(
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "organizer":
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user


# =========================================================
# STAFF
# =========================================================

def get_staff(
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "staff":
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user


# =========================================================
# CUSTOMER
# =========================================================

def get_customer(
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user