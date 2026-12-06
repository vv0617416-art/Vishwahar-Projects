
import httpx

from fastapi import APIRouter, Request
from fastapi.responses import Response

from core.config import (
    AUTH_SERVICE_URL,
    CUSTOMER_SERVICE_URL,
    ACTIVITY_SERVICE_URL,
)

router = APIRouter()

SERVICE_URLS = {
    "auth": AUTH_SERVICE_URL,
    "customers": CUSTOMER_SERVICE_URL,
    "activities": ACTIVITY_SERVICE_URL,
}

ALLOWED_METHODS = [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
]


async def forward_request(
    service: str,
    path: str,
    request: Request,
) -> Response:
    service_url = SERVICE_URLS.get(service)

    if not service_url:
        return Response(
            content='{"detail":"Service not found"}',
            status_code=404,
            media_type="application/json",
        )

    # Build the upstream URL.
    remaining_path = path.strip("/")
    target_url = f"{service_url.rstrip('/')}/{service}"

    if remaining_path:
        target_url = f"{target_url}/{remaining_path}"

    # Forward request headers, including Authorization.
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
            upstream_response = await client.request(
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
            for key, value in upstream_response.headers.items()
            if key.lower() not in excluded_headers
        }

        return Response(
            content=upstream_response.content,
            status_code=upstream_response.status_code,
            headers=response_headers,
        )

    except httpx.TimeoutException:
        return Response(
            content='{"detail":"Microservice request timed out"}',
            status_code=504,
            media_type="application/json",
        )

    except httpx.RequestError:
        return Response(
            content='{"detail":"Microservice is unavailable"}',
            status_code=503,
            media_type="application/json",
        )


@router.api_route(
    "/{service}",
    methods=ALLOWED_METHODS,
    operation_id="proxy_root",
)
async def proxy_root(
    service: str,
    request: Request,
):
    return await forward_request(
        service=service,
        path="",
        request=request,
    )


@router.api_route(
    "/{service}/{path:path}",
    methods=ALLOWED_METHODS,
    operation_id="proxy_service",
)
async def proxy_service(
    service: str,
    path: str,
    request: Request,
):
    return await forward_request(
        service=service,
        path=path,
        request=request,
    )
