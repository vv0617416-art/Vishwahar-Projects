
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.models.webhook_delivery_log import WebhookDeliveryLog
from app.schemas.webhook_delivery_log import (
    WebhookDeliveryLogResponse,
)

router = APIRouter(
    prefix="/webhook-logs",
    tags=["Webhook Logs"],
)


@router.get(
    "/",
    response_model=dict,
)
def list_webhook_logs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    delivery_status: str | None = Query(
        default=None,
        pattern="^(SUCCESS|FAILED|PENDING)$",
    ),
    purchase_order_id: int | None = Query(default=None, gt=0),
    event_type: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    query = db.query(WebhookDeliveryLog)

    if delivery_status:
        query = query.filter(
            WebhookDeliveryLog.status == delivery_status
        )

    if purchase_order_id is not None:
        query = query.filter(
            WebhookDeliveryLog.purchase_order_id
            == purchase_order_id
        )

    if event_type:
        query = query.filter(
            WebhookDeliveryLog.event_type == event_type
        )

    total = query.count()

    logs = (
        query
        .order_by(WebhookDeliveryLog.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": [
            WebhookDeliveryLogResponse.model_validate(log)
            for log in logs
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (
            (total + page_size - 1) // page_size
        ),
    }
