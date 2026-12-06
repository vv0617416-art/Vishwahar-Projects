
import httpx

from fastapi import APIRouter, Request
from fastapi.responses import Response

from app.core.config import settings


router = APIRouter()


SERVICES = {
    "authservice": settings.AUTH_SERVICE_URL,
    "doctorservice": settings.DOCTOR_SERVICE_URL,
    "appointmentservice": settings.APPOINTMENT_SERVICE_URL,
    "recordservice": settings.PATIENT_RECORDS_SERVICE_URL,
    "notificationservice": settings.NOTIFICATION_SERVICE_URL,
    "analyticsservice": settings.ANALYTICS_SERVICE_URL,
}


async def forward_request(
    request: Request,
    service_name: str,
    path: str = ""
):
    service_url = SERVICES.get(service_name)

    if not service_url:
        return Response(
            content='{"detail":"Service not found"}',
            status_code=404,
            media_type="application/json"
        )

    target_url = f"{service_url.rstrip('/')}/{path}"

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in {
            "host",
            "content-length",
            "connection"
        }
    }

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            service_response = await client.request(
                method=request.method,
                url=target_url,
                params=request.query_params,
                content=body,
                headers=headers
            )

        response_headers = {
            key: value
            for key, value in service_response.headers.items()
            if key.lower() not in {
                "content-length",
                "transfer-encoding",
                "connection",
                "content-encoding"
            }
        }

        return Response(
            content=service_response.content,
            status_code=service_response.status_code,
            headers=response_headers
        )

    except httpx.RequestError:
        return Response(
            content='{"detail":"Unable to connect to the requested service"}',
            status_code=502,
            media_type="application/json"
        )


def create_service_proxy(service_name: str):

    async def proxy_endpoint(
        request: Request,
        path: str = ""
    ):
        return await forward_request(
            request,
            service_name,
            path
        )

    return proxy_endpoint


for service_name in SERVICES:

    router.add_api_route(
        f"/{service_name}/",
        create_service_proxy(service_name),
        methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        include_in_schema=False
    )

    router.add_api_route(
        f"/{service_name}/{{path:path}}",
        create_service_proxy(service_name),
        methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        include_in_schema=False
    )
