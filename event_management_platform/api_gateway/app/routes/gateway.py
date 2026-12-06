import httpx

from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import Response

from app.core.config import settings

router = APIRouter()


SERVICE_URLS = {
    "authservice": settings.AUTH_SERVICE_URL,
    "eventservice": settings.EVENT_SERVICE_URL,
    "bookingservice": settings.BOOKING_SERVICE_URL,
    "paymentservice": settings.PAYMENT_SERVICE_URL,
    "notificationservice": settings.NOTIFICATION_SERVICE_URL,
    "analyticsservice": settings.ANALYTICS_SERVICE_URL
}


ALLOWED_METHODS = [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
    "HEAD"
]


@router.api_route(
    "/{path:path}",
    methods=ALLOWED_METHODS
)
async def gateway_proxy(
    path: str,
    request: Request
):

    parts = path.split("/", 1)

    service = parts[0].lower()

    service_url = SERVICE_URLS.get(service)

    if not service_url:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    # Remove gateway service prefix

    remaining_path = parts[1] if len(parts) > 1 else ""

    target_url = service_url.rstrip("/")

    if remaining_path:
        target_url += "/" + remaining_path

    else:
        target_url += "/"

    # Preserve query parameters

    if request.url.query:
        target_url += "?" + request.url.query

    # Forward request headers

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in [
            "host",
            "content-length",
            "connection"
        ]
    }

    try:

        async with httpx.AsyncClient(timeout=30.0) as client:

            response = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                content=await request.body()
            )

        response_headers = {
            key: value
            for key, value in response.headers.items()
            if key.lower() not in [
                "content-length",
                "transfer-encoding",
                "connection",
                "content-encoding"
            ]
        }

        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=response_headers
        )

    except httpx.RequestError as error:

        raise HTTPException(
            status_code=502,
            detail=f"Service communication failed: {str(error)}"
        )