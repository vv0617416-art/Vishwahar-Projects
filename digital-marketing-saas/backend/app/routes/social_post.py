from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.social_post import SocialPost
from app.models.social_account import SocialAccount
from app.models.campaign import Campaign
from app.models.user import User

from app.schemas.social_post import (
    SocialPostCreate,
    SocialPostUpdate
)

from app.core.deps import (
    get_current_user,
    require_role
)

from app.services.buffer import publish_buffer_post


router = APIRouter(
    prefix="/social-posts",
    tags=["Social Posts"]
)



@router.post("/")
def create_social_post(
    data: SocialPostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):

    
    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id == data.campaign_id,
        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

  

    if current_user.role == "marketing_manager":

        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )

  

    if campaign.status != "Active":

        raise HTTPException(
            status_code=400,
            detail=(
                "Campaign must be approved "
                "before creating a post"
            )
        )

   
    account = db.query(
        SocialAccount
    ).filter(
        SocialAccount.id ==
        data.social_account_id,

        SocialAccount.organization_id ==
        current_user.organization_id
    ).first()

    if not account:

        raise HTTPException(
            status_code=404,
            detail="Social account not found"
        )



    if account.platform != "instagram":

        raise HTTPException(
            status_code=400,
            detail="Only Instagram accounts are supported"
        )



    if not data.media_url:

        raise HTTPException(
            status_code=400,
            detail="Instagram posts require an image URL"
        )



    post = SocialPost(

        campaign_id=data.campaign_id,

        social_account_id=data.social_account_id,

        content=data.content,

        media_url=data.media_url,

        scheduled_at=data.scheduled_at

    )

    

    if data.scheduled_at:

        post.status = "Scheduled"

    else:

        post.status = "Draft"

    db.add(post)

    db.commit()

    db.refresh(post)

    return {

        "message":
            "Instagram post created successfully",

        "post_id":
            post.id,

        "status":
            post.status,

        "scheduled_at":
            post.scheduled_at

    }



@router.get("/")
def get_social_posts(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

 

    if current_user.role == "organization_admin":

        posts = (
            db.query(SocialPost)
            .join(
                Campaign,
                SocialPost.campaign_id ==
                Campaign.id
            )
            .filter(
                Campaign.organization_id ==
                current_user.organization_id
            )
            .all()
        )


    elif current_user.role == "marketing_manager":

        posts = (
            db.query(SocialPost)
            .join(
                Campaign,
                SocialPost.campaign_id ==
                Campaign.id
            )
            .filter(
                Campaign.organization_id ==
                current_user.organization_id,

                Campaign.marketing_manager_id ==
                current_user.id
            )
            .all()
        )

    else:

        return []

    return [

        {

            "id":
                post.id,

            "campaign_id":
                post.campaign_id,

            "social_account_id":
                post.social_account_id,

            "content":
                post.content,

            "media_url":
                post.media_url,

            "scheduled_at":
                post.scheduled_at,

            "published_at":
                post.published_at,

            "status":
                post.status,

            "buffer_post_id":
                post.buffer_post_id,

            "buffer_due_at":
                post.buffer_due_at

        }

        for post in posts

    ]




@router.put("/{post_id}")
def update_social_post(
    post_id: int,
    data: SocialPostUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):


    post = (
        db.query(SocialPost)
        .join(
            Campaign,
            SocialPost.campaign_id ==
            Campaign.id
        )
        .filter(
            SocialPost.id == post_id,

            Campaign.organization_id ==
            current_user.organization_id
        )
        .first()
    )

    if not post:

        raise HTTPException(
            status_code=404,
            detail="Social post not found"
        )


    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id ==
        post.campaign_id,

        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

 

    if current_user.role == "marketing_manager":

        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )

 

    if post.status not in [
        "Draft",
        "Failed"
    ]:

        raise HTTPException(
            status_code=400,
            detail=(
                "Only Draft or Failed posts "
                "can be edited"
            )
        )



    new_campaign = db.query(
        Campaign
    ).filter(
        Campaign.id ==
        data.campaign_id,

        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not new_campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

  

    if current_user.role == "marketing_manager":

        if new_campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )

  

    if new_campaign.status != "Active":

        raise HTTPException(
            status_code=400,
            detail="Campaign must be Active"
        )

 

    account = db.query(
        SocialAccount
    ).filter(
        SocialAccount.id ==
        data.social_account_id,

        SocialAccount.organization_id ==
        current_user.organization_id
    ).first()

    if not account:

        raise HTTPException(
            status_code=404,
            detail="Social account not found"
        )

    if account.platform != "instagram":

        raise HTTPException(
            status_code=400,
            detail="Only Instagram accounts are supported"
        )

  

    if not data.media_url:

        raise HTTPException(
            status_code=400,
            detail="Instagram posts require an image URL"
        )

    

    post.campaign_id = data.campaign_id

    post.social_account_id = (
        data.social_account_id
    )

    post.content = data.content

    post.media_url = data.media_url

    post.scheduled_at = data.scheduled_at



    if data.scheduled_at:

        post.status = "Scheduled"

    else:

        post.status = "Draft"

   

    post.buffer_post_id = None

    post.buffer_due_at = None

    post.published_at = None

    db.commit()

    db.refresh(post)

    return {

        "message":
            "Instagram post updated successfully",

        "post_id":
            post.id,

        "status":
            post.status,

        "scheduled_at":
            post.scheduled_at

    }



@router.post("/{post_id}/publish")
def publish_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):



    post = (
        db.query(SocialPost)
        .join(
            Campaign,
            SocialPost.campaign_id ==
            Campaign.id
        )
        .filter(
            SocialPost.id == post_id,

            Campaign.organization_id ==
            current_user.organization_id
        )
        .first()
    )

    if not post:

        raise HTTPException(
            status_code=404,
            detail="Social post not found"
        )

    

    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id ==
        post.campaign_id,

        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    

    if current_user.role == "marketing_manager":

        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )

    

    if post.status == "Published":

        raise HTTPException(
            status_code=400,
            detail="Post already published"
        )

 

    if (
        post.status == "Scheduled"
        and post.buffer_post_id
    ):

        raise HTTPException(
            status_code=400,
            detail="Post already scheduled in Buffer"
        )

    

    if campaign.status != "Active":

        raise HTTPException(
            status_code=400,
            detail=(
                "Campaign must be approved "
                "before publishing"
            )
        )

   

    account = db.query(
        SocialAccount
    ).filter(
        SocialAccount.id ==
        post.social_account_id,

        SocialAccount.organization_id ==
        current_user.organization_id
    ).first()

    if not account:

        raise HTTPException(
            status_code=404,
            detail="Social account not found"
        )

    if account.platform != "instagram":

        raise HTTPException(
            status_code=400,
            detail="Only Instagram publishing is supported"
        )




    if not post.media_url:

        raise HTTPException(
            status_code=400,
            detail="Instagram post requires an image URL"
        )



    post.status = "Publishing"

    db.commit()

    try:

        result = publish_buffer_post(

            text=post.content,

            image_url=post.media_url,

            scheduled_at=post.scheduled_at

        )

    except Exception as e:

        post.status = "Failed"

        db.commit()

        raise HTTPException(
            status_code=500,
            detail={
                "message":
                    "Buffer publishing failed",

                "error":
                    str(e)
            }
        )


    create_post = (
        result
        .get("data", {})
        .get("createPost")
    )

    if not create_post:

        post.status = "Failed"

        db.commit()

        raise HTTPException(
            status_code=400,
            detail={
                "message":
                    "Buffer post creation failed",

                "error":
                    result
            }
        )


    if "message" in create_post:

        post.status = "Failed"

        db.commit()

        raise HTTPException(
            status_code=400,
            detail={
                "message":
                    "Instagram post scheduling failed",

                "error":
                    create_post["message"]
            }
        )

 

    buffer_post = create_post.get("post")

    if not buffer_post:

        post.status = "Failed"

        db.commit()

        raise HTTPException(
            status_code=400,
            detail={
                "message":
                    "Buffer did not return post details",

                "error":
                    result
            }
        )



    post.buffer_post_id = (
        buffer_post.get("id")
    )

    

    buffer_due_at = (
        buffer_post.get("dueAt")
    )

    if buffer_due_at:

        try:

            post.buffer_due_at = (
                datetime.fromisoformat(
                    buffer_due_at.replace(
                        "Z",
                        "+00:00"
                    )
                ).replace(
                    tzinfo=None
                )
            )

        except Exception:

            post.buffer_due_at = None



    buffer_channel_id = (
        result.get(
            "_buffer_channel_id"
        )
    )

    if buffer_channel_id:

        account.account_id = (
            buffer_channel_id
        )



    post.status = "Scheduled"

    db.commit()

    db.refresh(post)



    return {

        "message":
            "Instagram post scheduled successfully",

        "post_id":
            post.id,

        "status":
            post.status,

        "platform":
            "instagram",

        "buffer_post_id":
            post.buffer_post_id,

        "buffer_due_at":
            post.buffer_due_at,

        "scheduled_at":
            post.scheduled_at,

        "buffer_channel_id":
            buffer_channel_id,

        "media_url":
            post.media_url,

        "note":
            (
                "Buffer will send an Instagram "
                "notification. Open Instagram "
                "and publish the post manually."
            )

    }




@router.delete("/{post_id}")
def delete_social_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):

    

    post = (
        db.query(SocialPost)
        .join(
            Campaign,
            SocialPost.campaign_id ==
            Campaign.id
        )
        .filter(
            SocialPost.id == post_id,

            Campaign.organization_id ==
            current_user.organization_id
        )
        .first()
    )

    if not post:

        raise HTTPException(
            status_code=404,
            detail="Social post not found"
        )

  

    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id ==
        post.campaign_id,

        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    

    if current_user.role == "marketing_manager":

        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )



    if post.status == "Published":

        raise HTTPException(
            status_code=400,
            detail="Published post cannot be deleted"
        )

  

    if post.status == "Scheduled":

        raise HTTPException(
            status_code=400,
            detail=(
                "Scheduled post cannot be deleted. "
                "Cancel the Buffer notification first."
            )
        )

   
    if post.status not in [
        "Draft",
        "Failed"
    ]:

        raise HTTPException(
            status_code=400,
            detail="This post cannot be deleted"
        )

    db.delete(post)

    db.commit()

    return {

        "message":
            "Social post deleted successfully",

        "post_id":
            post_id

    }