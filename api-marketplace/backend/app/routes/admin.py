from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.deps import get_db, require_role
from app.models.api import API
from app.models.user import User
from app.models.subscription import Subscription
from app.models.api_plan import APIPlan


router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
)


# ============================================================
# Admin Dashboard Summary
# ============================================================

@router.get("/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    total_apis = (
        db.query(API)
        .count()
    )

    draft_apis = (
        db.query(API)
        .filter(
            API.status == "DRAFT"
        )
        .count()
    )

    submitted_apis = (
        db.query(API)
        .filter(
            API.status == "SUBMITTED"
        )
        .count()
    )

    admin_review_apis = (
        db.query(API)
        .filter(
            API.status == "ADMIN_REVIEW"
        )
        .count()
    )

    approved_apis = (
        db.query(API)
        .filter(
            API.status == "APPROVED"
        )
        .count()
    )

    published_apis = (
        db.query(API)
        .filter(
            API.status == "PUBLISHED"
        )
        .count()
    )

    return {
        "total_apis": total_apis,
        "draft_apis": draft_apis,
        "submitted_apis": submitted_apis,
        "admin_review_apis": admin_review_apis,
        "approved_apis": approved_apis,
        "published_apis": published_apis,
    }


# ============================================================
# APIs Waiting For Review
# ============================================================

@router.get("/apis/review")
def admin_review_apis(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    return (
        db.query(API)
        .filter(
            API.status.in_(
                [
                    "SUBMITTED",
                    "ADMIN_REVIEW",
                ]
            )
        )
        .all()
    )


# ============================================================
# Published APIs
# ============================================================

@router.get("/apis/published")
def admin_published_apis(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    return (
        db.query(API)
        .filter(
            API.status == "PUBLISHED"
        )
        .all()
    )


# ============================================================
# Approved APIs
# ============================================================

@router.get("/apis/approved")
def admin_approved_apis(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    return (
        db.query(API)
        .filter(
            API.status.in_(
                [
                    "APPROVED",
                    "PUBLISHED",
                ]
            )
        )
        .order_by(
            API.id.desc()
        )
        .all()
    )


# ============================================================
# All Platform Subscriptions
# ============================================================

@router.get("/subscriptions")
def admin_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    subscriptions = (
        db.query(Subscription)
        .order_by(
            Subscription.id.desc()
        )
        .all()
    )

    return subscriptions


# ============================================================
# Platform Revenue
# ============================================================

@router.get("/revenue")
def admin_revenue(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("platform_admin")
    ),
):
    total_subscriptions = (
        db.query(Subscription)
        .count()
    )

    active_subscriptions = (
        db.query(Subscription)
        .filter(
            Subscription.status == "ACTIVE"
        )
        .count()
    )

    pending_subscriptions = (
        db.query(Subscription)
        .filter(
            Subscription.status == "PENDING"
        )
        .count()
    )

    cancelled_subscriptions = (
        db.query(Subscription)
        .filter(
            Subscription.status == "CANCELLED"
        )
        .count()
    )

    active_revenue = (
        db.query(
            func.coalesce(
                func.sum(APIPlan.price),
                0,
            )
        )
        .join(
            Subscription,
            Subscription.plan_id == APIPlan.id,
        )
        .filter(
            Subscription.status == "ACTIVE"
        )
        .scalar()
    )

    pending_value = (
        db.query(
            func.coalesce(
                func.sum(APIPlan.price),
                0,
            )
        )
        .join(
            Subscription,
            Subscription.plan_id == APIPlan.id,
        )
        .filter(
            Subscription.status == "PENDING"
        )
        .scalar()
    )

    return {
        "total_subscriptions": total_subscriptions,
        "active_subscriptions": active_subscriptions,
        "pending_subscriptions": pending_subscriptions,
        "cancelled_subscriptions": cancelled_subscriptions,
        "active_subscription_value": float(
            active_revenue or 0
        ),
        "pending_subscription_value": float(
            pending_value or 0
        ),
    }