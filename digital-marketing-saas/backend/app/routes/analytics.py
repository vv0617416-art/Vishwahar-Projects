from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date

from app.db.database import get_db

from app.models.user import User
from app.models.campaign import Campaign
from app.models.campaign_metric import CampaignMetric

from app.core.deps import get_current_user


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


# Campaign Analytics
@router.get("/campaign/{campaign_id}")
def get_campaign_analytics(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id,
        Campaign.organization_id == current_user.organization_id
    ).first()

    if not campaign:
        return {
            "message": "Campaign not found"
        }

    result = db.query(
        func.coalesce(func.sum(CampaignMetric.impressions), 0),
        func.coalesce(func.sum(CampaignMetric.clicks), 0),
        func.coalesce(func.sum(CampaignMetric.likes), 0),
        func.coalesce(func.sum(CampaignMetric.shares), 0),
        func.coalesce(func.sum(CampaignMetric.conversions), 0)
    ).filter(
        CampaignMetric.campaign_id == campaign_id
    ).first()

    impressions = result[0]
    clicks = result[1]
    likes = result[2]
    shares = result[3]
    conversions = result[4]

    if impressions > 0:
        engagement_rate = (
            (likes + shares + clicks) / impressions
        ) * 100
    else:
        engagement_rate = 0

    return {
        "campaign_id": campaign_id,
        "campaign_name": campaign.name,
        "impressions": impressions,
        "clicks": clicks,
        "likes": likes,
        "shares": shares,
        "conversions": conversions,
        "engagement_rate": round(engagement_rate, 2)
    }


# Organization Analytics
@router.get("/organization")
def get_organization_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    organization_id = current_user.organization_id

    result = db.query(
        func.coalesce(func.sum(CampaignMetric.impressions), 0),
        func.coalesce(func.sum(CampaignMetric.clicks), 0),
        func.coalesce(func.sum(CampaignMetric.likes), 0),
        func.coalesce(func.sum(CampaignMetric.shares), 0),
        func.coalesce(func.sum(CampaignMetric.conversions), 0)
    ).join(
        Campaign,
        CampaignMetric.campaign_id == Campaign.id
    ).filter(
        Campaign.organization_id == organization_id
    ).first()

    impressions = result[0]
    clicks = result[1]
    likes = result[2]
    shares = result[3]
    conversions = result[4]

    if impressions > 0:
        engagement_rate = (
            (likes + shares + clicks) / impressions
        ) * 100
    else:
        engagement_rate = 0

    return {
        "organization_id": organization_id,
        "impressions": impressions,
        "clicks": clicks,
        "likes": likes,
        "shares": shares,
        "conversions": conversions,
        "engagement_rate": round(engagement_rate, 2)
    }


# Analytics Filters
@router.get("/filter")
def filter_analytics(
    campaign_id: int = None,
    client_id: int = None,
    platform: str = None,
    start_date: date = None,
    end_date: date = None,

    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    query = db.query(CampaignMetric).join(
        Campaign,
        CampaignMetric.campaign_id == Campaign.id
    )

    # Organization filter
    query = query.filter(
        Campaign.organization_id ==
        current_user.organization_id
    )

    # Campaign filter
    if campaign_id:
        query = query.filter(
            CampaignMetric.campaign_id == campaign_id
        )

    # Client filter
    if client_id:
        query = query.filter(
            Campaign.client_id == client_id
        )

    # Platform filter
    if platform:
        query = query.filter(
            CampaignMetric.platform == platform
        )

    # Start date filter
    if start_date:
        query = query.filter(
            CampaignMetric.recorded_at >= start_date
        )

    # End date filter
    if end_date:
        query = query.filter(
            CampaignMetric.recorded_at <= end_date
        )

    metrics = query.all()

    impressions = sum(
        metric.impressions or 0
        for metric in metrics
    )

    clicks = sum(
        metric.clicks or 0
        for metric in metrics
    )

    likes = sum(
        metric.likes or 0
        for metric in metrics
    )

    shares = sum(
        metric.shares or 0
        for metric in metrics
    )

    conversions = sum(
        metric.conversions or 0
        for metric in metrics
    )

    if impressions > 0:
        engagement_rate = (
            (likes + shares + clicks)
            / impressions
        ) * 100
    else:
        engagement_rate = 0

    return {
        "filters": {
            "campaign_id": campaign_id,
            "client_id": client_id,
            "platform": platform,
            "start_date": start_date,
            "end_date": end_date
        },
        "analytics": {
            "impressions": impressions,
            "clicks": clicks,
            "likes": likes,
            "shares": shares,
            "conversions": conversions,
            "engagement_rate": round(
                engagement_rate,
                2
            )
        }
    }