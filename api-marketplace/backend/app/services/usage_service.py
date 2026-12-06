from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.usage_summary import UsageSummary


# ============================================================
# Update Usage Summary
# ============================================================

def update_usage_summary(
    db: Session,
    developer_id: int,
    api_id: int,
    status_code: int,
):
    # Current month period
    now = datetime.utcnow()

    period_start = datetime(
        now.year,
        now.month,
        1,
    )

    # Calculate next month
    if now.month == 12:
        period_end = datetime(
            now.year + 1,
            1,
            1,
        )
    else:
        period_end = datetime(
            now.year,
            now.month + 1,
            1,
        )

    # ========================================================
    # Find Existing Summary
    # ========================================================

    summary = (
        db.query(UsageSummary)
        .filter(
            UsageSummary.developer_id == developer_id,
            UsageSummary.api_id == api_id,
            UsageSummary.period_start == period_start,
            UsageSummary.period_end == period_end,
        )
        .first()
    )

    # ========================================================
    # Create Summary if Not Exists
    # ========================================================

    if not summary:
        summary = UsageSummary(
            developer_id=developer_id,
            api_id=api_id,
            period_start=period_start,
            period_end=period_end,
            total_requests=0,
            successful_requests=0,
            failed_requests=0,
        )

        db.add(summary)

    # ========================================================
    # Update Request Counts
    # ========================================================

    summary.total_requests += 1

    if 200 <= status_code < 400:
        summary.successful_requests += 1
    else:
        summary.failed_requests += 1

    db.commit()
    db.refresh(summary)

    return summary