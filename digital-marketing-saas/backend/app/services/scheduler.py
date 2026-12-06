from datetime import datetime

from app.db.database import SessionLocal
from app.models.social_post import SocialPost
from app.models.social_account import SocialAccount
from app.models.campaign import Campaign

from app.services.facebook import publish_facebook_post


def publish_scheduled_posts():

    db = SessionLocal()

    try:
        now = datetime.utcnow()

        posts = db.query(SocialPost).filter(
            SocialPost.status == "Scheduled",
            SocialPost.scheduled_at <= now
        ).all()

        for post in posts:

            campaign = db.query(Campaign).filter(
                Campaign.id == post.campaign_id
            ).first()

            account = db.query(SocialAccount).filter(
                SocialAccount.id == post.social_account_id
            ).first()

            if not campaign or not account:
                post.status = "Failed"
                continue

            if campaign.status != "Active":
                post.status = "Failed"
                continue

            post.status = "Publishing"
            db.commit()

            if account.platform != "facebook":
                post.status = "Failed"
                db.commit()
                continue

            result = publish_facebook_post(
                page_id=account.account_id,
                access_token=account.access_token,
                message=post.content
            )

            if result["success"]:

                post.status = "Published"
                post.published_at = datetime.utcnow()

            else:

                post.status = "Failed"

            db.commit()

    finally:
        db.close()