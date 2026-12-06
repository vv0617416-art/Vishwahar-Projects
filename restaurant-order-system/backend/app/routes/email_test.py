from fastapi import APIRouter, HTTPException

from app.services.email_service import send_email


router = APIRouter(
    prefix="/email-test",
    tags=["Email Test"],
)


@router.post("")
def test_email(to_email: str):
    try:
        send_email(
            to_email=to_email,
            subject="Restaurant System Email Test",
            body=(
                "Hello,\n\n"
                "This is a test email from the "
                "Restaurant Order & Table Reservation System.\n\n"
                "Email service is working successfully."
            ),
        )

        return {
            "message": "Test email sent successfully"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )