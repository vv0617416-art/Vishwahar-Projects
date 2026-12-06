
import httpx

from fastapi import HTTPException, Request
from fastapi.responses import Response

from core.config import (
    AUTH_SERVICE_URL,
    CUSTOMER_SERVICE_URL,
    ACTIVITY_SERVICE_URL,
)


SERVICE_URLS = {
    "auth": AUTH_SERVICE_URL,
    "customers": CUSTOMER_SERVICE_URL,
    "activities": ACTIVITY_SERVICE_URL,
}


async def forward_request(
    service: str,
    path: str,
    request: Request,
) -> Response:
    service_url = SERVICE_URLS.get(service)

    if not service_url:
        raise HTTPException(
            status_code=404,
            detail="Microservice not found",
        )

    target_url = service_url.rstrip("/")

    if path:
        target_url = f"{target_url}/{path.lstrip('/')}"

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in {
            "host",
            "content-length",
            "connection",
        }
    }

    try:
        async with httpx.AsyncClient(
            timeout=15.0,
            follow_redirects=True,
        ) as client:
            upstream = await client.request(
                method=request.method,
                url=target_url,
                params=request.query_params,
                content=await request.body(),
                headers=headers,
            )

        excluded_headers = {
            "content-encoding",
            "content-length",
            "transfer-encoding",
            "connection",
        }

        response_headers = {
            key: value
            for key, value in upstream.headers.items()
            if key.lower() not in excluded_headers
        }

        return Response(
            content=upstream.content,
            status_code=upstream.status_code,
            headers=response_headers,
        )

    except httpx.TimeoutException as exc:
        raise HTTPException(
            status_code=504,
            detail="Microservice request timed out",
        ) from exc

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Microservice is unavailable",
        ) from exc
