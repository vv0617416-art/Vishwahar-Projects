from datetime import datetime, timedelta

from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.models.api import API
from app.models.api_endpoint import APIEndpoint
from app.models.api_request_log import APIRequestLog
from app.models.user import User


# ============================================================
# Overall Usage Analytics
# ============================================================

def get_usage_analytics(
    db: Session,
    developer_id: int | None = None,
    api_id: int | None = None,
):
    query = db.query(APIRequestLog)

    if developer_id is not None:
        query = query.filter(
            APIRequestLog.developer_id == developer_id
        )

    if api_id is not None:
        query = query.filter(
            APIRequestLog.api_id == api_id
        )

    total_requests = query.count()

    successful_requests = (
        query
        .filter(
            APIRequestLog.status_code >= 200,
            APIRequestLog.status_code < 400,
        )
        .count()
    )

    failed_requests = (
        query
        .filter(
            APIRequestLog.status_code >= 400
        )
        .count()
    )

    average_response_time = (
        query.with_entities(
            func.avg(
                APIRequestLog.response_time_ms
            )
        )
        .scalar()
    )

    if total_requests > 0:
        error_rate = (
            failed_requests / total_requests
        ) * 100
    else:
        error_rate = 0

    return {
        "total_requests": total_requests,
        "successful_requests": successful_requests,
        "failed_requests": failed_requests,
        "average_response_time_ms": round(
            float(average_response_time or 0),
            2,
        ),
        "error_rate": round(
            error_rate,
            2,
        ),
    }


# ============================================================
# Daily Request Analytics
# ============================================================

def get_daily_requests(
    db: Session,
    developer_id: int | None = None,
    api_id: int | None = None,
    days: int = 30,
):
    start_date = datetime.utcnow() - timedelta(
        days=days
    )

    query = (
        db.query(
            func.date(
                APIRequestLog.request_timestamp
            ).label("date"),

            func.count(
                APIRequestLog.id
            ).label("total_requests"),

            func.sum(
                case(
                    (
                        (
                            APIRequestLog.status_code >= 200
                        )
                        & (
                            APIRequestLog.status_code < 400
                        ),
                        1,
                    ),
                    else_=0,
                )
            ).label("successful_requests"),

            func.sum(
                case(
                    (
                        APIRequestLog.status_code >= 400,
                        1,
                    ),
                    else_=0,
                )
            ).label("failed_requests"),

            func.avg(
                APIRequestLog.response_time_ms
            ).label("average_response_time_ms"),
        )
        .filter(
            APIRequestLog.request_timestamp >= start_date
        )
    )

    if developer_id is not None:
        query = query.filter(
            APIRequestLog.developer_id == developer_id
        )

    if api_id is not None:
        query = query.filter(
            APIRequestLog.api_id == api_id
        )

    results = (
        query
        .group_by(
            func.date(
                APIRequestLog.request_timestamp
            )
        )
        .order_by(
            func.date(
                APIRequestLog.request_timestamp
            )
        )
        .all()
    )

    return [
        {
            "date": row.date,
            "total_requests": int(
                row.total_requests or 0
            ),
            "successful_requests": int(
                row.successful_requests or 0
            ),
            "failed_requests": int(
                row.failed_requests or 0
            ),
            "average_response_time_ms": round(
                float(
                    row.average_response_time_ms or 0
                ),
                2,
            ),
        }
        for row in results
    ]


# ============================================================
# API Usage Analytics
# ============================================================

def get_api_usage(
    db: Session,
    developer_id: int | None = None,
):
    query = (
        db.query(
            API.id.label("api_id"),
            API.name.label("api_name"),

            func.count(
                APIRequestLog.id
            ).label("total_requests"),

            func.sum(
                case(
                    (
                        (
                            APIRequestLog.status_code >= 200
                        )
                        & (
                            APIRequestLog.status_code < 400
                        ),
                        1,
                    ),
                    else_=0,
                )
            ).label("successful_requests"),

            func.sum(
                case(
                    (
                        APIRequestLog.status_code >= 400,
                        1,
                    ),
                    else_=0,
                )
            ).label("failed_requests"),

            func.avg(
                APIRequestLog.response_time_ms
            ).label("average_response_time_ms"),
        )
        .join(
            APIRequestLog,
            APIRequestLog.api_id == API.id,
        )
    )

    if developer_id is not None:
        query = query.filter(
            APIRequestLog.developer_id == developer_id
        )

    results = (
        query
        .group_by(
            API.id,
            API.name,
        )
        .order_by(
            func.count(
                APIRequestLog.id
            ).desc()
        )
        .all()
    )

    analytics = []

    for row in results:
        total_requests = int(
            row.total_requests or 0
        )

        successful_requests = int(
            row.successful_requests or 0
        )

        failed_requests = int(
            row.failed_requests or 0
        )

        if total_requests > 0:
            error_rate = (
                failed_requests / total_requests
            ) * 100
        else:
            error_rate = 0

        analytics.append(
            {
                "api_id": row.api_id,
                "api_name": row.api_name,
                "total_requests": total_requests,
                "successful_requests": successful_requests,
                "failed_requests": failed_requests,
                "average_response_time_ms": round(
                    float(
                        row.average_response_time_ms
                        or 0
                    ),
                    2,
                ),
                "error_rate": round(
                    error_rate,
                    2,
                ),
            }
        )

    return analytics


# ============================================================
# Endpoint Usage Analytics
# ============================================================

def get_endpoint_usage(
    db: Session,
    api_id: int | None = None,
    developer_id: int | None = None,
):
    query = (
        db.query(
            APIEndpoint.id.label("endpoint_id"),
            APIEndpoint.method.label("method"),
            APIEndpoint.path.label("path"),

            func.count(
                APIRequestLog.id
            ).label("total_requests"),

            func.sum(
                case(
                    (
                        (
                            APIRequestLog.status_code >= 200
                        )
                        & (
                            APIRequestLog.status_code < 400
                        ),
                        1,
                    ),
                    else_=0,
                )
            ).label("successful_requests"),

            func.sum(
                case(
                    (
                        APIRequestLog.status_code >= 400,
                        1,
                    ),
                    else_=0,
                )
            ).label("failed_requests"),

            func.avg(
                APIRequestLog.response_time_ms
            ).label("average_response_time_ms"),
        )
        .join(
            APIRequestLog,
            APIRequestLog.endpoint_id
            == APIEndpoint.id,
        )
    )

    if api_id is not None:
        query = query.filter(
            APIRequestLog.api_id == api_id
        )

    if developer_id is not None:
        query = query.filter(
            APIRequestLog.developer_id
            == developer_id
        )

    results = (
        query
        .group_by(
            APIEndpoint.id,
            APIEndpoint.method,
            APIEndpoint.path,
        )
        .order_by(
            func.count(
                APIRequestLog.id
            ).desc()
        )
        .all()
    )

    analytics = []

    for row in results:
        total_requests = int(
            row.total_requests or 0
        )

        successful_requests = int(
            row.successful_requests or 0
        )

        failed_requests = int(
            row.failed_requests or 0
        )

        if total_requests > 0:
            error_rate = (
                failed_requests / total_requests
            ) * 100
        else:
            error_rate = 0

        analytics.append(
            {
                "endpoint_id": row.endpoint_id,
                "method": row.method,
                "path": row.path,
                "total_requests": total_requests,
                "successful_requests": successful_requests,
                "failed_requests": failed_requests,
                "average_response_time_ms": round(
                    float(
                        row.average_response_time_ms
                        or 0
                    ),
                    2,
                ),
                "error_rate": round(
                    error_rate,
                    2,
                ),
            }
        )

    return analytics


# ============================================================
# Developer Usage Analytics
# ============================================================

def get_developer_usage(
    db: Session,
    api_id: int | None = None,
):
    query = (
        db.query(
            User.id.label("developer_id"),
            User.name.label("developer_name"),

            func.count(
                APIRequestLog.id
            ).label("total_requests"),

            func.sum(
                case(
                    (
                        (
                            APIRequestLog.status_code >= 200
                        )
                        & (
                            APIRequestLog.status_code < 400
                        ),
                        1,
                    ),
                    else_=0,
                )
            ).label("successful_requests"),

            func.sum(
                case(
                    (
                        APIRequestLog.status_code >= 400,
                        1,
                    ),
                    else_=0,
                )
            ).label("failed_requests"),

            func.avg(
                APIRequestLog.response_time_ms
            ).label("average_response_time_ms"),
        )
        .join(
            APIRequestLog,
            APIRequestLog.developer_id == User.id,
        )
    )

    if api_id is not None:
        query = query.filter(
            APIRequestLog.api_id == api_id
        )

    results = (
        query
        .group_by(
            User.id,
            User.name,
        )
        .order_by(
            func.count(
                APIRequestLog.id
            ).desc()
        )
        .all()
    )

    analytics = []

    for row in results:
        total_requests = int(
            row.total_requests or 0
        )

        successful_requests = int(
            row.successful_requests or 0
        )

        failed_requests = int(
            row.failed_requests or 0
        )

        if total_requests > 0:
            error_rate = (
                failed_requests / total_requests
            ) * 100
        else:
            error_rate = 0

        analytics.append(
            {
                "developer_id": row.developer_id,
                "developer_name": row.developer_name,
                "total_requests": total_requests,
                "successful_requests": successful_requests,
                "failed_requests": failed_requests,
                "average_response_time_ms": round(
                    float(
                        row.average_response_time_ms
                        or 0
                    ),
                    2,
                ),
                "error_rate": round(
                    error_rate,
                    2,
                ),
            }
        )

    return analytics