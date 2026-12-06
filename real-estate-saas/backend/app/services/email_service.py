from fastapi_mail import FastMail, MessageSchema, MessageType

from app.utils.email_config import conf


async def send_email(
    subject: str,
    recipients: list[str],
    body: str
):

    message = MessageSchema(
        subject=subject,
        recipients=recipients,
        body=body,
        subtype=MessageType.html
    )

    fm = FastMail(conf)

    await fm.send_message(message)