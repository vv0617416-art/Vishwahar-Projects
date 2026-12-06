from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db

from app.models.campaign import Campaign
from app.models.client import Client
from app.models.campaign_approval import CampaignApproval
from app.models.user import User

from app.schemas.campaign_approval import ApprovalCreate

from app.core.deps import (
    get_current_user,
    require_role
)


router = APIRouter(
    prefix="/campaign-approvals",
    tags=["Campaign Approvals"]
)



@router.post("/{campaign_id}/send")
def send_for_approval(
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




    if campaign.status != "Draft":

        raise HTTPException(
            status_code=400,
            detail=(
                "Only draft campaigns can be sent "
                "for approval"
            )
        )



    client = db.query(
        Client
    ).filter(
        Client.id == campaign.client_id,

        Client.organization_id ==
        current_user.organization_id
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )



    existing_pending = db.query(
        CampaignApproval
    ).filter(
        CampaignApproval.campaign_id ==
        campaign.id,

        CampaignApproval.status ==
        "Pending"
    ).first()


    if existing_pending:

        raise HTTPException(
            status_code=400,
            detail="Campaign is already pending approval"
        )



    approval = CampaignApproval(

        campaign_id =
            campaign.id,

        client_id =
            client.id,

        status =
            "Pending",

        comments =
            None,

        reviewed_at =
            None
    )



    campaign.status = "Pending Approval"


    db.add(approval)

    db.commit()

    db.refresh(approval)


    return {

        "message":
            "Campaign sent for client approval",

        "approval_id":
            approval.id,

        "campaign_id":
            campaign.id,

        "status":
            "Pending"

    }




@router.get("/")
def get_my_approvals(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("client")
    )
):


    client = db.query(
        Client
    ).filter(
        Client.organization_id ==
        current_user.organization_id,

        Client.email ==
        current_user.email
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )




    approvals = db.query(
        CampaignApproval
    ).filter(
        CampaignApproval.client_id ==
        client.id
    ).order_by(
        CampaignApproval.id.desc()
    ).all()


    result = []


    for approval in approvals:

        campaign = db.query(
            Campaign
        ).filter(
            Campaign.id ==
            approval.campaign_id,

            Campaign.organization_id ==
            current_user.organization_id
        ).first()


        if not campaign:

            continue


        result.append({

            "approval_id":
                approval.id,

            "campaign_id":
                approval.campaign_id,

            "campaign_name":
                campaign.name,

            "description":
                campaign.description,

            "budget":
                campaign.budget,

            "start_date":
                campaign.start_date,

            "end_date":
                campaign.end_date,

            "media_url":
                campaign.media_url,

            "campaign_status":
                campaign.status,

            "status":
                approval.status,

            "comments":
                approval.comments,

            "reviewed_at":
                approval.reviewed_at

        })


    return result




@router.put("/{approval_id}")
def review_campaign(
    approval_id: int,
    data: ApprovalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("client")
    )
):



    approval = db.query(
        CampaignApproval
    ).filter(
        CampaignApproval.id ==
        approval_id
    ).first()


    if not approval:

        raise HTTPException(
            status_code=404,
            detail="Approval not found"
        )




    client = db.query(
        Client
    ).filter(
        Client.id ==
        approval.client_id,

        Client.organization_id ==
        current_user.organization_id,

        Client.email ==
        current_user.email
    ).first()


    if not client:

        raise HTTPException(
            status_code=403,
            detail="You cannot review this campaign"
        )




    if approval.status != "Pending":

        raise HTTPException(
            status_code=400,
            detail="Campaign has already been reviewed"
        )



    if data.status not in [
        "Approved",
        "Rejected"
    ]:

        raise HTTPException(
            status_code=400,
            detail="Status must be Approved or Rejected"
        )




    if data.status == "Rejected":

        if not data.comments or not data.comments.strip():

            raise HTTPException(
                status_code=400,
                detail="Comments are required when rejecting"
            )



    campaign = db.query(
        Campaign
    ).filter(
        Campaign.id ==
        approval.campaign_id,

        Campaign.organization_id ==
        current_user.organization_id
    ).first()


    if not campaign:

        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )




    approval.status = data.status

    approval.comments = data.comments

    approval.reviewed_at = datetime.utcnow()




    if data.status == "Approved":

        campaign.status = "Active"




    elif data.status == "Rejected":

        campaign.status = "Draft"


    db.commit()

    db.refresh(approval)

    db.refresh(campaign)


    return {

        "message":
            f"Campaign {data.status.lower()} successfully",

        "campaign_id":
            campaign.id,

        "campaign_status":
            campaign.status,

        "approval_status":
            approval.status

    }



@router.get("/{approval_id}")
def get_approval(
    approval_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    approval = db.query(
        CampaignApproval
    ).filter(
        CampaignApproval.id ==
        approval_id
    ).first()


    if not approval:

        raise HTTPException(
            status_code=404,
            detail="Approval not found"
        )




    client = db.query(
        Client
    ).filter(
        Client.id ==
        approval.client_id,

        Client.organization_id ==
        current_user.organization_id
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Approval not found"
        )




    if current_user.role == "client":

        if client.email != current_user.email:

            raise HTTPException(
                status_code=403,
                detail="You cannot access this approval"
            )



    if current_user.role == "marketing_manager":

        campaign = db.query(
            Campaign
        ).filter(
            Campaign.id ==
            approval.campaign_id
        ).first()


        if not campaign:

            raise HTTPException(
                status_code=404,
                detail="Campaign not found"
            )


        if campaign.marketing_manager_id != current_user.id:

            raise HTTPException(
                status_code=403,
                detail="You are not assigned to this campaign"
            )


    return approval