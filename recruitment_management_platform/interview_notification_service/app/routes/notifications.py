from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.models.notification import Notification
from app.schemas.notification import NotificationResponse

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/my", response_model=list[NotificationResponse])
def get_my_notifications(
    user=Depends(require_roles("Candidate")),
    db: Session = Depends(get_db),
):
    return (
        db.query(Notification)
        .filter(Notification.candidate_id == user["id"])
        .order_by(Notification.created_at.desc())
        .all()
    )