from fastapi_mail import (
    FastMail,
    MessageSchema
)

from app.core.email_config import conf

async def send_booking_email(
    email: str,
    property_title: str
):

    message = MessageSchema(
        subject="Booking Confirmed",

        recipients=[email],

        body=f"""
Your booking for
{property_title}
has been confirmed.
        """,

        subtype="plain"
    )

    fm = FastMail(conf)

    await fm.send_message(message)