import hashlib
import secrets
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.api_key import APIKey
from app.models.subscription import Subscription
from app.models.user import User
from app.schemas.api_key import (
    APIKeyCreate,
    APIKeyGenerateResponse,
    APIKeyResponse,
    APIKeyUpdate,
    APIKeyRevokeResponse,
)
from app.services.email_service import send_api_key_generated_email


router = APIRouter(
    prefix="/api-keys",
    tags=["API Keys"],
)


def hash_api_key(api_key: str) -> str:
    return hashlib.sha256(
        api_key.encode("utf-8")
    ).hexdigest()


def generate_api_key() -> str:
    return "ak_" + secrets.token_urlsafe(32)


@router.post(
    "/",
    response_model=APIKeyGenerateResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_api_key(
    request: APIKeyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == request.subscription_id,
            Subscription.developer_id == current_user.id,
            Subscription.status == "ACTIVE",
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active subscription not found",
        )

    raw_key = generate_api_key()

    key_prefix = raw_key[:10]
    key_hash = hash_api_key(raw_key)

    api_key = APIKey(
        developer_id=current_user.id,
        subscription_id=subscription.id,
        name=request.name,
        key_hash=key_hash,
        key_prefix=key_prefix,
        is_active=True,
        expires_at=request.expires_at,
    )

    db.add(api_key)
    db.commit()
    db.refresh(api_key)

    # --------------------------------------------------------
    # Send API Key Generated Email
    # --------------------------------------------------------

    try:
        send_api_key_generated_email(
            recipient=current_user.email,
            key_prefix=api_key.key_prefix,
            expires_at=api_key.expires_at,
        )
    except Exception:
        pass

    return {
        "id": api_key.id,
        "developer_id": api_key.developer_id,
        "subscription_id": api_key.subscription_id,
        "key_prefix": api_key.key_prefix,
        "is_active": api_key.is_active,
        "created_at": api_key.created_at,
        "last_used_at": api_key.last_used_at,
        "expires_at": api_key.expires_at,
        "api_key": raw_key,
    }


@router.get(
    "/",
    response_model=list[APIKeyResponse],
)
def get_api_keys(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    return (
        db.query(APIKey)
        .filter(
            APIKey.developer_id == current_user.id
        )
        .all()
    )


@router.get(
    "/{api_key_id}",
    response_model=APIKeyResponse,
)
def get_api_key(
    api_key_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    api_key = (
        db.query(APIKey)
        .filter(
            APIKey.id == api_key_id,
            APIKey.developer_id == current_user.id,
        )
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    return api_key


@router.put(
    "/{api_key_id}",
    response_model=APIKeyResponse,
)
def update_api_key(
    api_key_id: int,
    request: APIKeyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    api_key = (
        db.query(APIKey)
        .filter(
            APIKey.id == api_key_id,
            APIKey.developer_id == current_user.id,
        )
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    if request.name is not None:
        api_key.name = request.name

    if request.expires_at is not None:
        api_key.expires_at = request.expires_at

    db.commit()
    db.refresh(api_key)

    return api_key


@router.post(
    "/{api_key_id}/revoke",
    response_model=APIKeyRevokeResponse,
)
def revoke_api_key(
    api_key_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    api_key = (
        db.query(APIKey)
        .filter(
            APIKey.id == api_key_id,
            APIKey.developer_id == current_user.id,
        )
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    api_key.is_active = False

    db.commit()

    return {
        "message": "API key revoked successfully"
    }


@router.post(
    "/{api_key_id}/regenerate",
    response_model=APIKeyGenerateResponse,
)
def regenerate_api_key(
    api_key_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("developer")),
):
    old_key = (
        db.query(APIKey)
        .filter(
            APIKey.id == api_key_id,
            APIKey.developer_id == current_user.id,
        )
        .first()
    )

    if not old_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API key not found",
        )

    old_key.is_active = False

    raw_key = generate_api_key()

    new_key = APIKey(
        developer_id=current_user.id,
        subscription_id=old_key.subscription_id,
        name=old_key.name,
        key_hash=hash_api_key(raw_key),
        key_prefix=raw_key[:10],
        is_active=True,
        expires_at=old_key.expires_at,
    )

    db.add(new_key)
    db.commit()
    db.refresh(new_key)

    # --------------------------------------------------------
    # Send API Key Generated Email
    # --------------------------------------------------------

    try:
        send_api_key_generated_email(
            recipient=current_user.email,
            key_prefix=new_key.key_prefix,
            expires_at=new_key.expires_at,
        )
    except Exception:
        pass

    return {
        "id": new_key.id,
        "developer_id": new_key.developer_id,
        "subscription_id": new_key.subscription_id,
        "key_prefix": new_key.key_prefix,
        "is_active": new_key.is_active,
        "created_at": new_key.created_at,
        "last_used_at": new_key.last_used_at,
        "expires_at": new_key.expires_at,
        "api_key": raw_key,
    }