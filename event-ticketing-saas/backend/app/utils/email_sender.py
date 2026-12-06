from fastapi_mail import FastMail, MessageSchema, MessageType

from app.core.email import conf


async def send_booking_email(
    email: str,
    full_name: str
):

    message = MessageSchema(
        subject="Ticket Booking Confirmation",
        recipients=[email],
        body=f"""
Hello {full_name},

Your ticket has been booked successfully.

Thank you for choosing our Event Management Platform.
""",
        subtype=MessageType.plain
    )

    fm = FastMail(conf)

    await fm.send_message(message)