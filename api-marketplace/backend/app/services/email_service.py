import smtplib
from email.message import EmailMessage

from app.core.config import settings


# ============================================================
# Send Email
# ============================================================

def send_email(
    recipient: str,
    subject: str,
    body: str,
):
    if not settings.SMTP_HOST:
        raise ValueError(
            "SMTP host is not configured"
        )

    if not settings.SMTP_USERNAME:
        raise ValueError(
            "SMTP username is not configured"
        )

    if not settings.SMTP_PASSWORD:
        raise ValueError(
            "SMTP password is not configured"
        )

    message = EmailMessage()

    message["Subject"] = subject
    message["From"] = settings.SMTP_USERNAME
    message["To"] = recipient

    message.set_content(body)

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
    ) as server:

        server.starttls()

        server.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD,
        )

        server.send_message(message)

    return {
        "message": "Email sent successfully"
    }


# ============================================================
# API Approved Email
# ============================================================

def send_api_approved_email(
    recipient: str,
    api_name: str,
):
    subject = "API Approved"

    body = f"""
Hello,

Your API "{api_name}" has been approved successfully.

You can now continue with the API publishing process.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )


# ============================================================
# API Rejected Email
# ============================================================

def send_api_rejected_email(
    recipient: str,
    api_name: str,
):
    subject = "API Rejected"

    body = f"""
Hello,

Your API "{api_name}" has been rejected.

Please review the API details and make the required changes.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )


# ============================================================
# Subscription Activated Email
# ============================================================

def send_subscription_activated_email(
    recipient: str,
    api_name: str,
):
    subject = "Subscription Activated"

    body = f"""
Hello,

Your subscription for the API "{api_name}" has been activated successfully.

You can now access the API using your active subscription and API key.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )


# ============================================================
# Payment Failed Email
# ============================================================

def send_payment_failed_email(
    recipient: str,
    api_name: str,
):
    subject = "Payment Failed"

    body = f"""
Hello,

Your payment for the API "{api_name}" subscription has failed.

Please check your payment method and try again.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )


# ============================================================
# Subscription Cancelled Email
# ============================================================

def send_subscription_cancelled_email(
    recipient: str,
    api_name: str,
):
    subject = "Subscription Cancelled"

    body = f"""
Hello,

Your subscription for the API "{api_name}" has been cancelled successfully.

You will no longer have access to the API through this subscription.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )


# ============================================================
# API Key Generated Email
# ============================================================

def send_api_key_generated_email(
    recipient: str,
    key_prefix: str,
    expires_at=None,
):
    if expires_at:
        expiry_text = expires_at.strftime(
            "%Y-%m-%d %H:%M:%S"
        )
    else:
        expiry_text = "No expiration date"

    subject = "API Key Generated"

    body = f"""
Hello,

Your API key has been generated successfully.

API Key Prefix: {key_prefix}
Expires At: {expiry_text}

For security reasons, your complete API key is not included in this email.

Please keep your API key secure and do not share it with anyone.

Regards,
API Marketplace Team
"""

    return send_email(
        recipient=recipient,
        subject=subject,
        body=body,
    )