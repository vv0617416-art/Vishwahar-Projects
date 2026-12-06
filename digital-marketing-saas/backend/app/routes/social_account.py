from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.social_account import SocialAccount
from app.models.user import User

from app.schemas.social_account import SocialAccountCreate

from app.core.deps import (
    get_current_user,
    require_role
)


router = APIRouter(
    prefix="/social-accounts",
    tags=["Social Accounts"]
)


@router.post("/")
def connect_social_account(
    data: SocialAccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):

    # Supported platforms
    if data.platform not in [
        "facebook",
        "linkedin",
        "instagram"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported social media platform"
        )



    if data.platform == "instagram":

        if not data.account_id:
            raise HTTPException(
                status_code=400,
                detail="Buffer Instagram channel ID is required"
            )

        if not data.account_name:
            raise HTTPException(
                status_code=400,
                detail="Instagram account name is required"
            )

        if not data.access_token:
            raise HTTPException(
                status_code=400,
                detail="Buffer API key is required"
            )



    account = SocialAccount(
        organization_id=current_user.organization_id,
        platform=data.platform,
        account_name=data.account_name,
        account_id=data.account_id,
        access_token=data.access_token
    )

    db.add(account)

    db.commit()

    db.refresh(account)

    return {
        "message":
            "Social account connected successfully",

        "id":
            account.id,

        "platform":
            account.platform,

        "account_name":
            account.account_name,

        "account_id":
            account.account_id
    }




@router.get("/")
def get_social_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    accounts = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.organization_id ==
            current_user.organization_id
        )
        .all()
    )

    return [
        {
            "id":
                account.id,

            "platform":
                account.platform,

            "account_name":
                account.account_name,

            "account_id":
                account.account_id,

            "token_expiry":
                account.token_expiry,

            "connected_at":
                account.connected_at
        }

        for account in accounts
    ]