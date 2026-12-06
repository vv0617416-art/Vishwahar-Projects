from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from app.db.database import get_db
from app.models.property import Property
from app.models.booking import Booking
from app.models.payment import Payment
from app.models.user import User
from app.core.deps import require_admin
import json

# Redis optional — இல்லன்னாலும் crash ஆகாது
try:
    from app.core.redis import redis_client
    redis_client.ping()
    REDIS_OK = True
except Exception:
    redis_client = None
    REDIS_OK = False

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def cache_get(key):
    if not REDIS_OK or redis_client is None:
        return None
    try:
        val = redis_client.get(key)
        return json.loads(val) if val else None
    except Exception:
        return None


def cache_set(key, value, ttl=10):
    if not REDIS_OK or redis_client is None:
        return
    try:
        redis_client.setex(key, ttl, json.dumps(value))
    except Exception:
        pass


# 📊 DASHBOARD SUMMARY (ADMIN ONLY)
@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)
):
    cached = cache_get("dashboard_summary")
    if cached:
        return cached

    total_properties = db.query(func.count(Property.id)).scalar() or 0
    total_bookings   = db.query(func.count(Booking.id)).scalar() or 0
    total_revenue    = db.query(func.sum(Payment.amount)).scalar() or 0

    result = {
        "total_properties": total_properties,
        "total_bookings":   total_bookings,
        "total_revenue":    float(total_revenue)
    }

    cache_set("dashboard_summary", result, ttl=10)
    return result


# 📅 MONTHLY REVENUE (ADMIN ONLY)
@router.get("/monthly-revenue")
def monthly_revenue(
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)
):
    cached = cache_get("monthly_revenue")
    if cached:
        return cached

    data = (
        db.query(
            extract('month', Payment.created_at).label("month"),
            func.sum(Payment.amount).label("revenue")
        )
        .group_by(extract('month', Payment.created_at))
        .order_by(extract('month', Payment.created_at))
        .all()
    )

    result = [
        {"month": int(row.month), "revenue": float(row.revenue)}
        for row in data
        if row.month is not None
    ]

    cache_set("monthly_revenue", result, ttl=30)
    return result
