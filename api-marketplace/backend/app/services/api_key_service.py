from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.api_key import APIKey
from app.models.user import User
from app.services.email_service import send_email


def send_expiring_api_key_emails(
    db: Session,
    days_before_expiry: int = 7,
):
    """
    Send an email for API keys that will expire
    within the specified number of days.
    """

    now = datetime.utcnow()

    expiry_limit = now + timedelta(
        days=days_before_expiry
    )

    api_keys = (
        db.query(APIKey)
        .filter(
            APIKey.is_active == True,
            APIKey.expires_at.isnot(None),
            APIKey.expires_at >= now,
            APIKey.expires_at <= expiry_limit,
        )
        .all()
    )

    sent_count = 0

    for api_key in api_keys:

        user = (
            db.query(User)
            .filter(
                User.id == api_key.developer_id
            )
            .first()
        )

        if not user:
            continue

        try:
            send_email(
                recipient=user.email,
                subject="API Key Expiring Soon",
                body=f"""
Hello,

Your API key with prefix "{api_key.key_prefix}"
will expire soon.

Expiration Date:
{api_key.expires_at.strftime("%Y-%m-%d %H:%M:%S")}

Please generate a new API key before the current
key expires.

Regards,
API Marketplace Team
""",
            )

            sent_count += 1

        except Exception:
            continue

    return {
        "message": "API key expiry check completed",
        "emails_sent": sent_count,
    }