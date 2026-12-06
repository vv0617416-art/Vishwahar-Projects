import httpx

from fastapi import APIRouter, Request
from fastapi.responses import Response

from app.core.config import (
    AUTH_SERVICE_URL,
    PROJECT_SERVICE_URL,
    TASK_SERVICE_URL,
    COLLABORATION_SERVICE_URL,
    NOTIFICATION_SERVICE_URL,
    ANALYTICS_SERVICE_URL
)


router = APIRouter(tags=["API Gateway"])


async def forward_request(
    request: Request,
    service_url: str,
    path: str
):
    target_url = f"{service_url}/{path}"

    if request.url.query:
        target_url += f"?{request.url.query}"

    headers = dict(request.headers)
    headers.pop("host", None)
    headers.pop("content-length", None)

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                content=body
            )

        excluded_headers = {
            "content-encoding",
            "content-length",
            "transfer-encoding",
            "connection"
        }

        response_headers = {
            key: value
            for key, value in response.headers.items()
            if key.lower() not in excluded_headers
        }

        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=response_headers
        )

    except httpx.RequestError:
        return Response(
            content='{"detail":"Microservice is unavailable"}',
            status_code=503,
            media_type="application/json"
        )


# 1. Auth & Organization Service

@router.api_route(
    "/authservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def auth_proxy(request: Request, path: str):
    return await forward_request(
        request,
        AUTH_SERVICE_URL,
        path
    )




@router.api_route(
    "/projectservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def project_proxy(request: Request, path: str):
    return await forward_request(
        request,
        PROJECT_SERVICE_URL,
        path
    )




@router.api_route(
    "/taskservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def task_proxy(request: Request, path: str):
    return await forward_request(
        request,
        TASK_SERVICE_URL,
        path
    )


# 4. Collaboration Service

@router.api_route(
    "/collaborationservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def collaboration_proxy(request: Request, path: str):
    return await forward_request(
        request,
        COLLABORATION_SERVICE_URL,
        path
    )




@router.api_route(
    "/notificationservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def notification_proxy(request: Request, path: str):
    return await forward_request(
        request,
        NOTIFICATION_SERVICE_URL,
        path
    )



@router.api_route(
    "/analyticsservice/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
)
async def analytics_proxy(request: Request, path: str):
    return await forward_request(
        request,
        ANALYTICS_SERVICE_URL,
        path
    )