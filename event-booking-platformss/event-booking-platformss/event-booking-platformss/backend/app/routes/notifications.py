from fastapi import (
    APIRouter,
    Depends
)

from app.utils.dependencies import (
    get_current_user
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


@router.get("/")
def get_notifications(
    current_user=Depends(get_current_user)
):

    return [
        {
            "type": "booking",
            "message": "Booking confirmed successfully"
        },
        {
            "type": "payment",
            "message": "Payment completed successfully"
        }
    ]