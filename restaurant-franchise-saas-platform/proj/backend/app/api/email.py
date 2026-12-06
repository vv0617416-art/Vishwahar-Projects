from fastapi import APIRouter
from app.services.email_service import send_email

router = APIRouter(
    prefix="/email",
    tags=["Email"]
)


@router.get("/test")
async def test_email():

    await send_email(
        "yourmail@gmail.com",
        "Test Email",
        "<h1>Email Working</h1>"
    )

    return {
        "message": "Email sent"
    }