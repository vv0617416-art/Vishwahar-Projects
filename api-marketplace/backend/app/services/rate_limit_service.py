from fastapi import HTTPException, status
from redis import Redis

from app.core.config import settings


# ============================================================
# Redis Connection
# ============================================================

redis_client = Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True,
    protocol=2,
)


# ============================================================
# Rate Limit Check
# ============================================================

def check_rate_limit(
    api_key_id: int,
    requests_per_minute: int,
):
    if requests_per_minute <= 0:
        return {
            "limit": requests_per_minute,
            "remaining": 0,
            "reset": 60,
        }

    key = f"rate_limit:api_key:{api_key_id}"

    current_count = redis_client.incr(key)

    if current_count == 1:
        redis_client.expire(
            key,
            60,
        )

    ttl = redis_client.ttl(key)

    reset = ttl if ttl > 0 else 60

    remaining = max(
        requests_per_minute - current_count,
        0,
    )

    if current_count > requests_per_minute:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded",
            headers={
                "X-RateLimit-Limit": str(
                    requests_per_minute
                ),
                "X-RateLimit-Remaining": "0",
                "X-RateLimit-Reset": str(reset),
                "Retry-After": str(reset),
            },
        )

    return {
        "limit": requests_per_minute,
        "remaining": remaining,
        "reset": reset,
    }