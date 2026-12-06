from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.campaign import Campaign
from app.models.client import Client
from app.models.user import User
from app.models.subscription import Subscription
from app.models.campaign_approval import CampaignApproval
from app.models.social_post import SocialPost

from app.schemas.campaign import (
    CampaignCreate,
    CampaignUpdate
)

from app.core.deps import (
    get_current_user,
    require_role
)

from app.services.subscription import PLANS

import cloudinary.uploader

from app.core.cloudinary_config import cloudinary


router = APIRouter(
    prefix="/campaigns",
    tags=["Campaigns"]
)

@router.post("/")
def create_campaign(
    data: CampaignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id,
        Subscription.status == "active"
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=400,
            detail="Active subscription required"
        )

    plan = PLANS.get(subscription.plan)

    if not plan:
        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan"
        )

    active_campaign_count = db.query(
        Campaign
    ).filter(
        Campaign.organization_id ==
        current_user.organization_id,
        Campaign.status.in_([
            "Draft",
            "Pending Approval",
            "Active",
            "Paused"
        ])
    ).count()

    if plan["campaigns"] is not None:

        if active_campaign_count >= plan["campaigns"]:

            raise HTTPException(
                status_code=400,
                detail=(
                    f"{subscription.plan} plan allows only "
                    f"{plan['campaigns']} active campaigns"
                )
            )

    client = db.query(
        Client
    ).filter(
        Client.id == data.client_id,
        Client.organization_id ==
        current_user.organization_id
    ).first()

    if not client:
        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    marketing_manager_id = None

    if current_user.role == "marketing_manager":

        marketing_manager_id = current_user.id

    else:

        if data.marketing_manager_id:

            marketing_manager = db.query(
                User
            ).filter(
                User.id ==
                data.marketing_manager_id,
                User.organization_id ==
                current_user.organization_id,
                User.role ==
                "marketing_manager",
                User.is_active == True
            ).first()

            if not marketing_manager:

                raise HTTPException(
                    status_code=404,
                    detail="Marketing Manager not found"
                )

            marketing_manager_id = (
                marketing_manager.id
            )

    if data.end_date < data.start_date:

        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    campaign = Campaign(
        organization_id =
        current_user.organization_id,

        client_id =
        data.client_id,

        marketing_manager_id =
        marketing_manager_id,

        name =
        data.name,

        description =
        data.description,

        budget =
        data.budget,

        start_date =
        data.start_date,

        end_date =
        data.end_date,

        status =
        "Draft"
    )

    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    return {
        "message":
            "Campaign created successfully",
        "campaign":
            campaign
    }




@router.get("/")
def get_campaigns(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    if current_user.role == "client":

        client = db.query(
            Client
        ).filter(
            Client.organization_id ==
            current_user.organization_id,
            Client.email ==
            current_user.email
        ).first()

        if not client:
            return []

        campaigns = db.query(
            Campaign
        ).filter(
            Campaign.organization_id ==
            current_user.organization_id,
            Campaign.client_id ==
            client.id
        ).all()

        return campaigns

    if current_user.role == "marketing_manager":

        campaigns = db.query(
            Campaign
        ).filter(
            Campaign.organization_id ==
            current_user.organization_id,
            Campaign.marketing_manager_id ==
            current_user.id
        ).all()

        return campaigns

    if current_user.role == "organization_admin":

        campaigns = db.query(
            Campaign
        ).filter(
            Campaign.organization_id ==
            current_user.organization_id
        ).all()

        return campaigns

    if current_user.role == "super_admin":

        return db.query(
            Campaign
        ).all()

    return []




@router.get("/{campaign_id}")
def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id == campaign_id,
        Campaign.organization_id ==
        current_user.organization_id
    ).first()

    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    if current_user.role == "client":

        client = db.query(
            Client
        ).filter(
            Client.id ==
            campaign.client_id,
            Client.organization_id ==
            current_user.organization_id,
            Client.email ==
            current_user.email
        ).first()

        if not client:

            raise HTTPException(
                status_code=403,
                detail="You cannot access this campaign"
            )

    if current_user.role == "marketing_manager":

        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )

    return campaign



@router.put("/{campaign_id}")
def update_campaign(
    campaign_id: int,
    data: CampaignUpdate,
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
        Campaign.id == campaign_id,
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

    client = db.query(
        Client
    ).filter(
        Client.id == data.client_id,
        Client.organization_id ==
        current_user.organization_id
    ).first()

    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    if data.end_date < data.start_date:

        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    allowed_statuses = [
        "Draft",
        "Pending Approval",
        "Active",
        "Paused",
        "Completed",
        "Cancelled"
    ]

    if data.status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail="Invalid campaign status"
        )

    if data.status in [
        "Active",
        "Completed"
    ]:

        if campaign.status != data.status:

            raise HTTPException(
                status_code=403,
                detail=(
                    "Campaign cannot be moved directly to "
                    "Active or Completed. Client approval is required."
                )
            )

    if current_user.role == "organization_admin":

        if data.marketing_manager_id:

            marketing_manager = db.query(
                User
            ).filter(
                User.id ==
                data.marketing_manager_id,
                User.organization_id ==
                current_user.organization_id,
                User.role ==
                "marketing_manager",
                User.is_active == True
            ).first()

            if not marketing_manager:

                raise HTTPException(
                    status_code=404,
                    detail="Marketing Manager not found"
                )

            campaign.marketing_manager_id = (
                marketing_manager.id
            )

        else:

            campaign.marketing_manager_id = None

    if current_user.role == "marketing_manager":

        campaign.marketing_manager_id = current_user.id

    campaign.client_id = data.client_id
    campaign.name = data.name
    campaign.description = data.description
    campaign.budget = data.budget
    campaign.start_date = data.start_date
    campaign.end_date = data.end_date

    if data.status in [
        "Draft",
        "Pending Approval",
        "Paused",
        "Cancelled"
    ]:

        campaign.status = data.status

    db.commit()
    db.refresh(campaign)

    return {
        "message":
            "Campaign updated successfully",
        "campaign":
            campaign
    }




@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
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
        Campaign.id == campaign_id,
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

    try:

        db.query(
            CampaignApproval
        ).filter(
            CampaignApproval.campaign_id ==
            campaign.id
        ).delete(
            synchronize_session=False
        )




        db.query(
            SocialPost
        ).filter(
            SocialPost.campaign_id ==
            campaign.id
        ).delete(
            synchronize_session=False
        )



        db.delete(campaign)

        db.commit()


    except Exception as e:

        db.rollback()

        print(
            "DELETE CAMPAIGN ERROR:",
            repr(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


    return {
        "message":
            "Campaign and related records deleted successfully",

        "campaign_id":
            campaign_id
    }




@router.post("/{campaign_id}/upload")
def upload_campaign_creative(
    campaign_id: int,
    file: UploadFile = File(...),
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
        Campaign.id == campaign_id,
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

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    try:

        result = cloudinary.uploader.upload(
            file.file,
            folder="digital-marketing/campaigns"
        )

        campaign.media_url = result["secure_url"]

        db.commit()
        db.refresh(campaign)

        return {
            "message":
                "Campaign creative uploaded successfully",

            "campaign_id":
                campaign.id,

            "media_url":
                campaign.media_url
        }

    except Exception as e:

        db.rollback()

        print(
            "CAMPAIGN IMAGE UPLOAD ERROR:",
            repr(e)
        )

        raise HTTPException(
            status_code=500,
            detail="Image upload failed"
        )