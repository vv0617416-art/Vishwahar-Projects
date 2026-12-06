import time
import logging

from app.db.database import SessionLocal
from app.models.notification import Notification

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def process_notifications():
    db = SessionLocal()

    try:
        pending_notifications = (
            db.query(Notification)
            .filter(Notification.is_read.is_(False))
            .order_by(Notification.created_at.asc())
            .limit(50)
            .all()
        )

        for notification in pending_notifications:
            logger.info(
                "Pending notification: id=%s, recipient_id=%s, title=%s",
                notification.id,
                notification.recipient_id,
                notification.title,
            )

    except Exception:
        logger.exception("Error processing notifications")

    finally:
        db.close()


def run_worker():
    logger.info("Notification worker started")

    while True:
        process_notifications()
        time.sleep(10)


if __name__ == "__main__":
    run_worker()