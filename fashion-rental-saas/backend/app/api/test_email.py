from fastapi import APIRouter

from app.services.email_service import send_email

router = APIRouter(
    prefix="/email",
    tags=["Email"]
)

@router.get("/test")
def test_email():

    send_email(
        to_email="vv0617416@gmail.com",
        subject="Fashion Rental Test",
        body="Email service working"
    )

    return {
        "message": "Email sent"
    }