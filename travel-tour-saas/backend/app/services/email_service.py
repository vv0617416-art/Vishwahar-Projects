import smtplib
from email.message import EmailMessage

from app.core.config import settings


def send_email(
    to_email: str,
    subject: str,
    content: str
):
    # Check SMTP configuration
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        return {
            "success": False,
            "message": "SMTP configuration is not configured"
        }

    # Create email
    message = EmailMessage()

    message["From"] = settings.MAIL_FROM or settings.SMTP_USERNAME
    message["To"] = to_email
    message["Subject"] = subject

    message.set_content(content)

    try:
        # Connect to SMTP server
        with smtplib.SMTP(
            settings.SMTP_SERVER,
            settings.SMTP_PORT
        ) as server:

            # Secure connection
            server.starttls()

            # Login
            server.login(
                settings.SMTP_USERNAME,
                settings.SMTP_PASSWORD
            )

            # Send email
            server.send_message(message)

        return {
            "success": True,
            "message": "Email sent successfully"
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }




def send_booking_confirmation_email(
    to_email: str,
    booking_id: int
):
    return send_email(
        to_email=to_email,
        subject="Booking Confirmation",
        content=(
            f"Your booking #{booking_id} has been confirmed.\n\n"
            "Thank you for booking with us."
        )
    )




def send_payment_confirmation_email(
    to_email: str,
    booking_id: int,
    amount: float
):
    return send_email(
        to_email=to_email,
        subject="Payment Confirmation",
        content=(
            "Payment received successfully.\n\n"
            f"Booking ID: {booking_id}\n"
            f"Amount Paid: ₹{amount}"
        )
    )




def send_cancellation_email(
    to_email: str,
    booking_id: int,
    refund_amount: float
):
    return send_email(
        to_email=to_email,
        subject="Booking Cancellation",
        content=(
            f"Your booking #{booking_id} has been cancelled.\n\n"
            f"Refund Amount: ₹{refund_amount}"
        )
    )




def send_balance_reminder_email(
    to_email: str,
    booking_id: int,
    remaining_amount: float
):
    return send_email(
        to_email=to_email,
        subject="Balance Payment Reminder",
        content=(
            f"Balance payment reminder for booking #{booking_id}.\n\n"
            f"Remaining Amount: ₹{remaining_amount}"
        )
    )