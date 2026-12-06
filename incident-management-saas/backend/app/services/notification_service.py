from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.user import User


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str = "INCIDENT_UPDATE",
    incident_id: int | None = None,
) -> Notification:
    notification = Notification(
        user_id=user_id,
        incident_id=incident_id,
        title=title,
        message=message,
        notification_type=notification_type,
        is_read=False,
    )

    db.add(notification)
    db.flush()

    return notification


def notify_incident_participants(
    db: Session,
    incident,
    title: str,
    message: str,
    notification_type: str = "INCIDENT_UPDATE",
) -> list[Notification]:
    user_ids = {incident.reporter_id}

    if incident.assigned_agent_id:
        user_ids.add(incident.assigned_agent_id)

    notifications = []

    for user_id in user_ids:
        notifications.append(
            create_notification(
                db=db,
                user_id=user_id,
                incident_id=incident.id,
                title=title,
                message=message,
                notification_type=notification_type,
            )
        )

    return notifications