from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.user import User
from app.models.client import Client
from app.models.campaign import Campaign
from app.models.social_account import SocialAccount
from app.models.social_post import SocialPost
from app.models.subscription import Subscription
from app.models.organization import Organization

from app.core.deps import get_current_user

from app.services.subscription import PLANS


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

 

    if current_user.role == "super_admin":

       

        total_organizations = db.query(
            func.count(Organization.id)
        ).scalar()


      
        total_users = db.query(
            func.count(User.id)
        ).scalar()


        

        total_clients = db.query(
            func.count(Client.id)
        ).scalar()


    

        total_campaigns = db.query(
            func.count(Campaign.id)
        ).scalar()

        active_campaigns = db.query(
            func.count(Campaign.id)
        ).filter(
            Campaign.status == "Active"
        ).scalar()

        draft_campaigns = db.query(
            func.count(Campaign.id)
        ).filter(
            Campaign.status == "Draft"
        ).scalar()

        pending_approval_campaigns = db.query(
            func.count(Campaign.id)
        ).filter(
            Campaign.status == "Pending Approval"
        ).scalar()

        completed_campaigns = db.query(
            func.count(Campaign.id)
        ).filter(
            Campaign.status == "Completed"
        ).scalar()


     

        total_social_accounts = db.query(
            func.count(SocialAccount.id)
        ).scalar()


       

        total_social_posts = db.query(
            func.count(SocialPost.id)
        ).scalar()

        scheduled_posts = db.query(
            func.count(SocialPost.id)
        ).filter(
            SocialPost.status == "Scheduled"
        ).scalar()

        published_posts = db.query(
            func.count(SocialPost.id)
        ).filter(
            SocialPost.status == "Published"
        ).scalar()

        failed_posts = db.query(
            func.count(SocialPost.id)
        ).filter(
            SocialPost.status == "Failed"
        ).scalar()

        draft_posts = db.query(
            func.count(SocialPost.id)
        ).filter(
            SocialPost.status == "Draft"
        ).scalar()



        total_subscriptions = db.query(
            func.count(Subscription.id)
        ).scalar()

        active_subscriptions = db.query(
            func.count(Subscription.id)
        ).filter(
            Subscription.status == "active"
        ).scalar()


    

        return {

            "role": "super_admin",

            "platform": {

                "organizations":
                    total_organizations,

                "users":
                    total_users,

                "clients":
                    total_clients,

                "campaigns":
                    total_campaigns,

                "social_accounts":
                    total_social_accounts,

                "social_posts":
                    total_social_posts

            },

            "campaigns": {

                "total":
                    total_campaigns,

                "active":
                    active_campaigns,

                "draft":
                    draft_campaigns,

                "pending_approval":
                    pending_approval_campaigns,

                "completed":
                    completed_campaigns

            },

            "social_media": {

                "total_accounts":
                    total_social_accounts,

                "total_posts":
                    total_social_posts,

                "scheduled_posts":
                    scheduled_posts,

                "published_posts":
                    published_posts,

                "failed_posts":
                    failed_posts,

                "draft_posts":
                    draft_posts

            },

            "subscriptions": {

                "total":
                    total_subscriptions,

                "active":
                    active_subscriptions

            }

        }



    organization_id = current_user.organization_id


    

    total_clients = db.query(
        func.count(Client.id)
    ).filter(
        Client.organization_id == organization_id
    ).scalar()



    total_campaigns = db.query(
        func.count(Campaign.id)
    ).filter(
        Campaign.organization_id == organization_id
    ).scalar()

    active_campaigns = db.query(
        func.count(Campaign.id)
    ).filter(
        Campaign.organization_id == organization_id,
        Campaign.status == "Active"
    ).scalar()

    draft_campaigns = db.query(
        func.count(Campaign.id)
    ).filter(
        Campaign.organization_id == organization_id,
        Campaign.status == "Draft"
    ).scalar()

    pending_approval_campaigns = db.query(
        func.count(Campaign.id)
    ).filter(
        Campaign.organization_id == organization_id,
        Campaign.status == "Pending Approval"
    ).scalar()

    completed_campaigns = db.query(
        func.count(Campaign.id)
    ).filter(
        Campaign.organization_id == organization_id,
        Campaign.status == "Completed"
    ).scalar()


  


    total_social_accounts = db.query(
        func.count(SocialAccount.id)
    ).filter(
        SocialAccount.organization_id == organization_id
    ).scalar()



    total_social_posts = db.query(
        func.count(SocialPost.id)
    ).join(
        Campaign,
        SocialPost.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id
    ).scalar()


    scheduled_posts = db.query(
        func.count(SocialPost.id)
    ).join(
        Campaign,
        SocialPost.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id,
        SocialPost.status == "Scheduled"
    ).scalar()


    published_posts = db.query(
        func.count(SocialPost.id)
    ).join(
        Campaign,
        SocialPost.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id,
        SocialPost.status == "Published"
    ).scalar()


    failed_posts = db.query(
        func.count(SocialPost.id)
    ).join(
        Campaign,
        SocialPost.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id,
        SocialPost.status == "Failed"
    ).scalar()


    draft_posts = db.query(
        func.count(SocialPost.id)
    ).join(
        Campaign,
        SocialPost.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id,
        SocialPost.status == "Draft"
    ).scalar()




    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id == organization_id
    ).first()


    if subscription:

        subscription_plan = subscription.plan
        subscription_status = subscription.status

        plan = PLANS.get(
            subscription.plan
        )

        if plan:

            client_limit = plan["clients"]
            campaign_limit = plan["campaigns"]
            team_member_limit = plan["team_members"]

        else:

            client_limit = None
            campaign_limit = None
            team_member_limit = None

    else:

        subscription_plan = None
        subscription_status = None

        client_limit = None
        campaign_limit = None
        team_member_limit = None


  

    total_team_members = db.query(
        func.count(User.id)
    ).filter(
        User.organization_id == organization_id
    ).scalar()


  

    return {

        "role": current_user.role,

        "organization_id":
            organization_id,

        "clients": {

            "total":
                total_clients,

            "limit":
                client_limit

        },

        "campaigns": {

            "total":
                total_campaigns,

            "active":
                active_campaigns,

            "draft":
                draft_campaigns,

            "pending_approval":
                pending_approval_campaigns,

            "completed":
                completed_campaigns,

            "limit":
                campaign_limit

        },

        "social_media": {

            "total_accounts":
                total_social_accounts,

            "total_posts":
                total_social_posts,

            "scheduled_posts":
                scheduled_posts,

            "published_posts":
                published_posts,

            "failed_posts":
                failed_posts,

            "draft_posts":
                draft_posts

        },

        "team_members": {

            "total":
                total_team_members,

            "limit":
                team_member_limit

        },

        "subscription": {

            "plan":
                subscription_plan,

            "status":
                subscription_status

        }

    }