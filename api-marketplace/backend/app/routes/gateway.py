from datetime import datetime, timezone
import hashlib
import time
import uuid

import httpx

from fastapi import (
    APIRouter,
    Depends,
    Header,
    HTTPException,
    Request,
    Response,
    status,
)

from sqlalchemy.orm import Session

from app.core.deps import get_db

from app.models.api import API
from app.models.api_endpoint import APIEndpoint
from app.models.api_key import APIKey
from app.models.api_version import APIVersion
from app.models.api_plan import APIPlan
from app.models.subscription import Subscription
from app.models.api_request_log import APIRequestLog
from app.models.usage_summary import UsageSummary
from app.models.user import User

from app.services.rate_limit_service import check_rate_limit

from app.services.email_service import send_email

from app.services.webhook_service import (
    get_event_webhooks,
    create_webhook_delivery,
    deliver_webhook,
)


router = APIRouter(
    prefix="/api-gateway",
    tags=["API Gateway"],
)


# ============================================================
# Common Gateway Processing
# ============================================================

async def process_gateway_request(
    api_slug: str,
    path: str,
    request: Request,
    db: Session,
    x_api_key: str | None,
):
    start_time = time.time()

    # ---------------------------------------------------------
    # 1. Get API Key
    # ---------------------------------------------------------

    api_key_value = x_api_key

    if not api_key_value:
        authorization = request.headers.get("Authorization")

        if authorization and authorization.startswith("Bearer "):
            api_key_value = authorization.split(" ", 1)[1]

    if not api_key_value:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="API key is required",
        )

    # ---------------------------------------------------------
    # 2. Hash API Key
    # ---------------------------------------------------------

    key_hash = hashlib.sha256(
        api_key_value.encode("utf-8")
    ).hexdigest()

    api_key = (
        db.query(APIKey)
        .filter(
            APIKey.key_hash == key_hash,
            APIKey.is_active == True,
        )
        .first()
    )

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
        )

    # ---------------------------------------------------------
    # 3. Check API Key Expiration
    # ---------------------------------------------------------

    if api_key.expires_at:
        current_time = (
            datetime.now(timezone.utc)
            .replace(tzinfo=None)
        )

        if api_key.expires_at < current_time:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="API key has expired",
            )

    # ---------------------------------------------------------
    # 4. Get Subscription
    # ---------------------------------------------------------

    subscription = (
        db.query(Subscription)
        .filter(
            Subscription.id == api_key.subscription_id,
            Subscription.developer_id == api_key.developer_id,
        )
        .first()
    )

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription not found",
        )

    # ---------------------------------------------------------
    # 5. Check Subscription Status
    # ---------------------------------------------------------

    if subscription.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Subscription is not active",
        )

    # ---------------------------------------------------------
    # 6. Get Subscription Plan
    # ---------------------------------------------------------

    plan = (
        db.query(APIPlan)
        .filter(
            APIPlan.id == subscription.plan_id
        )
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subscription plan not found",
        )

    # ---------------------------------------------------------
    # 7. Get Published API
    # ---------------------------------------------------------

    api = (
        db.query(API)
        .filter(
            API.id == subscription.api_id,
            API.slug == api_slug,
            API.status == "PUBLISHED",
        )
        .first()
    )

    if not api:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API not found",
        )

    # ---------------------------------------------------------
    # 8. Get API Version
    # ---------------------------------------------------------

    api_version = (
        db.query(APIVersion)
        .filter(
            APIVersion.api_id == api.id,
            APIVersion.status.in_(
                ["ACTIVE", "DEPRECATED"]
            ),
        )
        .order_by(
            APIVersion.id.desc()
        )
        .first()
    )

    if not api_version:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active API version not found",
        )

    version_deprecated = (
        api_version.status == "DEPRECATED"
    )

    # ---------------------------------------------------------
    # 9. Normalize Path
    # ---------------------------------------------------------

    normalized_path = path.strip()

    if not normalized_path.startswith("/"):
        normalized_path = "/" + normalized_path

    # ---------------------------------------------------------
    # 10. Find Endpoint
    # ---------------------------------------------------------

    endpoint = (
        db.query(APIEndpoint)
        .filter(
            APIEndpoint.api_version_id == api_version.id,
            APIEndpoint.path == normalized_path,
            APIEndpoint.method == request.method.upper(),
        )
        .first()
    )

    if not endpoint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="API endpoint not found",
        )

    # ---------------------------------------------------------
    # 11. Rate Limit
    # ---------------------------------------------------------

    rate_limit_result = None

    try:
        rate_limit_result = check_rate_limit(
            api_key_id=api_key.id,
            requests_per_minute=plan.requests_per_minute,
        )

        print(
            "RATE LIMIT RESULT:",
            rate_limit_result,
        )

    except HTTPException as exc:

        # -----------------------------------------------------
        # Rate Limit Exceeded Email
        # -----------------------------------------------------

        if exc.status_code == status.HTTP_429_TOO_MANY_REQUESTS:

            developer = (
                db.query(User)
                .filter(
                    User.id == api_key.developer_id
                )
                .first()
            )

            if developer:

                try:
                    send_email(
                        recipient=developer.email,
                        subject="API Rate Limit Exceeded",
                        body=f"""
Hello,

Your API request rate limit has been exceeded.

API: {api.name}
API Key Prefix: {api_key.key_prefix}
Rate Limit: {plan.requests_per_minute} requests per minute
Endpoint: {request.method.upper()} {normalized_path}

Please wait until the rate limit resets before making
additional API requests.

Regards,
API Marketplace Team
""",
                    )

                except Exception:
                    pass

        raise

    except Exception as e:
        print(
            "RATE LIMIT ERROR:",
            repr(e),
        )

        # Redis failure should not break gateway
        rate_limit_result = None

    # ---------------------------------------------------------
    # 12. Build External API URL
    # ---------------------------------------------------------

    base_url = api_version.base_url.rstrip("/")

    target_url = f"{base_url}{normalized_path}"

    # Preserve query parameters
    query_params = request.url.query

    if query_params:
        target_url = f"{target_url}?{query_params}"

    # ---------------------------------------------------------
    # 13. Prepare Headers
    # ---------------------------------------------------------

    forwarded_headers = dict(request.headers)

    forwarded_headers.pop("authorization", None)
    forwarded_headers.pop("x-api-key", None)
    forwarded_headers.pop("host", None)

    # ---------------------------------------------------------
    # 14. Read Request Body
    # ---------------------------------------------------------

    body = await request.body()

    response_status = 502
    response_content = b""
    response_headers = {}
    response_media_type = None

    response_time_ms = 0

    try:

        # -----------------------------------------------------
        # 15. Forward Request
        # -----------------------------------------------------

        async with httpx.AsyncClient(
            timeout=30.0
        ) as client:

            upstream_response = await client.request(
                method=request.method,
                url=target_url,
                headers=forwarded_headers,
                content=body,
            )

        response_status = upstream_response.status_code

        # Store response content before client closes
        response_content = upstream_response.content

        # Copy safe response headers
        response_headers = {
            key: value
            for key, value in upstream_response.headers.items()
            if key.lower()
            not in {
                "content-length",
                "transfer-encoding",
                "connection",
            }
        }

        response_media_type = (
            upstream_response.headers.get(
                "content-type"
            )
        )

    except httpx.RequestError:

        response_status = 502

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to reach external API",
        )

    finally:

        # -----------------------------------------------------
        # 16. Calculate Response Time
        # -----------------------------------------------------

        response_time_ms = int(
            (time.time() - start_time) * 1000
        )

        # -----------------------------------------------------
        # 17. Update API Key Last Used
        # -----------------------------------------------------

        api_key.last_used_at = (
            datetime.now(timezone.utc)
            .replace(tzinfo=None)
        )

        # -----------------------------------------------------
        # 18. Create Request Log
        # -----------------------------------------------------

        request_log = APIRequestLog(
            api_id=api.id,
            api_version_id=api_version.id,
            developer_id=api_key.developer_id,
            endpoint_id=endpoint.id,
            api_key_id=api_key.id,
            method=request.method.upper(),
            status_code=response_status,
            response_time_ms=response_time_ms,
            request_timestamp=(
                datetime.now(timezone.utc)
                .replace(tzinfo=None)
            ),
        )

        db.add(request_log)

        # -----------------------------------------------------
        # 19. Usage Summary
        # -----------------------------------------------------

        now = (
            datetime.now(timezone.utc)
            .replace(tzinfo=None)
        )

        period_start = now.replace(
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0,
        )

        if now.month == 12:

            period_end = now.replace(
                year=now.year + 1,
                month=1,
                day=1,
                hour=0,
                minute=0,
                second=0,
                microsecond=0,
            )

        else:

            period_end = now.replace(
                month=now.month + 1,
                day=1,
                hour=0,
                minute=0,
                second=0,
                microsecond=0,
            )

        usage = (
            db.query(UsageSummary)
            .filter(
                UsageSummary.developer_id
                == api_key.developer_id,

                UsageSummary.api_id
                == api.id,

                UsageSummary.period_start
                == period_start,

                UsageSummary.period_end
                == period_end,
            )
            .first()
        )

        if not usage:

            usage = UsageSummary(
                developer_id=api_key.developer_id,
                api_id=api.id,
                period_start=period_start,
                period_end=period_end,
                total_requests=0,
                successful_requests=0,
                failed_requests=0,
            )

            db.add(usage)

        usage.total_requests += 1

        if 200 <= response_status < 400:
            usage.successful_requests += 1
        else:
            usage.failed_requests += 1

        db.commit()

    # ---------------------------------------------------------
    # 20. Add Rate Limit Headers
    # ---------------------------------------------------------

    if isinstance(rate_limit_result, dict):

        limit_value = rate_limit_result.get(
            "limit"
        )

        remaining_value = rate_limit_result.get(
            "remaining"
        )

        reset_value = rate_limit_result.get(
            "reset"
        )

        if limit_value is not None:
            response_headers[
                "X-RateLimit-Limit"
            ] = str(limit_value)

        if remaining_value is not None:
            response_headers[
                "X-RateLimit-Remaining"
            ] = str(remaining_value)

        if reset_value is not None:
            response_headers[
                "X-RateLimit-Reset"
            ] = str(reset_value)

    # ---------------------------------------------------------
    # 21. Deprecated Version Warning
    # ---------------------------------------------------------

    if version_deprecated:

        response_headers[
            "Warning"
        ] = '299 - "API version is deprecated"'

        response_headers[
            "X-API-Version-Status"
        ] = "DEPRECATED"

    # ---------------------------------------------------------
    # 22. Trigger Webhook
    # ---------------------------------------------------------

    webhooks = get_event_webhooks(
        db=db,
        api_id=api.id,
        event_type="api.request",
    )

    webhook_payload = {
        "event_id": str(uuid.uuid4()),
        "event_type": "api.request",
        "api_id": api.id,
        "api_version_id": api_version.id,
        "developer_id": api_key.developer_id,
        "endpoint_id": endpoint.id,
        "method": request.method.upper(),
        "status_code": response_status,
        "response_time_ms": response_time_ms,
    }

    for webhook in webhooks:

        delivery, is_duplicate = create_webhook_delivery(
            db=db,
            webhook=webhook,
            payload=webhook_payload,
        )

        # -----------------------------------------------------
        # Duplicate event
        # -----------------------------------------------------

        if is_duplicate:
            continue

        await deliver_webhook(
            db=db,
            webhook=webhook,
            delivery=delivery,
            payload=webhook_payload,
        )

    # ---------------------------------------------------------
    # 23. Return External API Response
    # ---------------------------------------------------------

    return Response(
        content=response_content,
        status_code=response_status,
        headers=response_headers,
        media_type=response_media_type,
    )


# ============================================================
# GET
# ============================================================

@router.get(
    "/{api_slug}/{path:path}",
    name="Gateway GET",
)
async def gateway_get(
    api_slug: str,
    path: str,
    request: Request,
    x_api_key: str | None = Header(
        default=None,
        alias="X-API-Key",
        description="API key generated from the API Keys section",
    ),
    db: Session = Depends(get_db),
):
    return await process_gateway_request(
        api_slug=api_slug,
        path=path,
        request=request,
        db=db,
        x_api_key=x_api_key,
    )


# ============================================================
# POST
# ============================================================

@router.post(
    "/{api_slug}/{path:path}",
    name="Gateway POST",
)
async def gateway_post(
    api_slug: str,
    path: str,
    request: Request,
    x_api_key: str | None = Header(
        default=None,
        alias="X-API-Key",
        description="API key generated from the API Keys section",
    ),
    db: Session = Depends(get_db),
):
    return await process_gateway_request(
        api_slug=api_slug,
        path=path,
        request=request,
        db=db,
        x_api_key=x_api_key,
    )


# ============================================================
# PUT
# ============================================================

@router.put(
    "/{api_slug}/{path:path}",
    name="Gateway PUT",
)
async def gateway_put(
    api_slug: str,
    path: str,
    request: Request,
    x_api_key: str | None = Header(
        default=None,
        alias="X-API-Key",
        description="API key generated from the API Keys section",
    ),
    db: Session = Depends(get_db),
):
    return await process_gateway_request(
        api_slug=api_slug,
        path=path,
        request=request,
        db=db,
        x_api_key=x_api_key,
    )


# ============================================================
# PATCH
# ============================================================

@router.patch(
    "/{api_slug}/{path:path}",
    name="Gateway PATCH",
)
async def gateway_patch(
    api_slug: str,
    path: str,
    request: Request,
    x_api_key: str | None = Header(
        default=None,
        alias="X-API-Key",
        description="API key generated from the API Keys section",
    ),
    db: Session = Depends(get_db),
):
    return await process_gateway_request(
        api_slug=api_slug,
        path=path,
        request=request,
        db=db,
        x_api_key=x_api_key,
    )


# ============================================================
# DELETE
# ============================================================

@router.delete(
    "/{api_slug}/{path:path}",
    name="Gateway DELETE",
)
async def gateway_delete(
    api_slug: str,
    path: str,
    request: Request,
    x_api_key: str | None = Header(
        default=None,
        alias="X-API-Key",
        description="API key generated from the API Keys section",
    ),
    db: Session = Depends(get_db),
):
    return await process_gateway_request(
        api_slug=api_slug,
        path=path,
        request=request,
        db=db,
        x_api_key=x_api_key,
    )