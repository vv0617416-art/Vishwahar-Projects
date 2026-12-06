from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.social_account import SocialAccount
from app.models.user import User

from app.core.deps import get_current_user

from app.services.instagram import (
    get_instagram_authorization_url,
    exchange_code_for_token
)


router = APIRouter(
    prefix="/auth",
    tags=["Instagram Authentication"]
)



@router.get("/instagram/")
def instagram_login():

    url = get_instagram_authorization_url()

    return RedirectResponse(
        url=url
    )




@router.get("/instagram/callback")
def instagram_callback(
    code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Exchange authorization code
    result = exchange_code_for_token(code)

    if not result["success"]:

        raise HTTPException(
            status_code=400,
            detail=result["error"]
        )

    token_data = result["data"]

    access_token = token_data.get(
        "access_token"
    )

    user_id = token_data.get(
        "user_id"
    )

    if not access_token:

        raise HTTPException(
            status_code=400,
            detail="Instagram access token not received"
        )

 

    existing_account = (
        db.query(SocialAccount)
        .filter(
            SocialAccount.organization_id ==
            current_user.organization_id,

            SocialAccount.platform ==
            "instagram",

            SocialAccount.account_id ==
            str(user_id)
        )
        .first()
    )

    if existing_account:

        existing_account.access_token = access_token

        db.commit()
        db.refresh(existing_account)

        return {
            "message":
                "Instagram account reconnected successfully",
            "id":
                existing_account.id,
            "platform":
                "instagram",
            "account_name":
                existing_account.account_name,
            "account_id":
                existing_account.account_id
        }



    account = SocialAccount(
        organization_id=current_user.organization_id,
        platform="instagram",
        account_name="Instagram Account",
        account_id=str(user_id),
        access_token=access_token
    )

    db.add(account)
    db.commit()
    db.refresh(account)

    return {
        "message":
            "Instagram account connected successfully",
        "id":
            account.id,
        "platform":
            "instagram",
        "account_name":
            account.account_name,
        "account_id":
            account.account_id
    }