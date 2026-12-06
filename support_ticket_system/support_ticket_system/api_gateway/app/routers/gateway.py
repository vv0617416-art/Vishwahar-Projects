
import httpx

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.openapi.utils import get_openapi
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer

from app.core.config import settings

router = APIRouter()

# Swagger UI-ல் Authorize button உருவாக்கும் Bearer scheme.
bearer_scheme = HTTPBearer(auto_error=False)

SERVICES = {
    "auth": {
        "url": settings.AUTH_SERVICE_URL,
        "prefix": "/auth",
        "tag": "1. Authentication & User Management",
    },
    "tickets": {
        "url": settings.TICKET_SERVICE_URL,
        "prefix": "/tickets",
        "tag": "2. Support Ticket Management",
    },
    "assignments": {
        "url": settings.ASSIGNMENT_SERVICE_URL,
        "prefix": "/assignments",
        "tag": "3. Support Ticket Assignment",
    },
    "notifications": {
        "url": settings.NOTIFICATION_SERVICE_URL,
        "prefix": "/notifications",
        "tag": "4. Ticket Notifications",
    },
    "analytics": {
        "url": settings.ANALYTICS_SERVICE_URL,
        "prefix": "/analytics",
        "tag": "5. Ticket Analytics",
    },
}

HOP_BY_HOP_HEADERS = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
    "host",
    "content-length",
    "content-encoding",
}


async def forward_request(
    service_name: str,
    path: str,
    request: Request,
):
    service = SERVICES[service_name]

    base_url = service["url"].rstrip("/")
    url = f"{base_url}{service['prefix']}{path}"

    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in HOP_BY_HOP_HEADERS
    }

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            upstream = await client.request(
                method=request.method,
                url=url,
                params=list(request.query_params.multi_items()),
                headers=headers,
                content=body if body else None,
            )
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"detail": f"{service_name} service timed out"},
        )
    except httpx.RequestError:
        return JSONResponse(
            status_code=503,
            content={"detail": f"{service_name} service is unavailable"},
        )

    response_headers = {
        key: value
        for key, value in upstream.headers.items()
        if key.lower() not in HOP_BY_HOP_HEADERS
    }

    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        headers=response_headers,
        media_type=upstream.headers.get("content-type"),
    )


def add_service_routes(
    service_name: str,
    public_prefix: str,
    tag: str,
):
    async def proxy_root(
        request: Request,
        _credentials=Depends(bearer_scheme),
    ):
        return await forward_request(service_name, "/", request)

    async def proxy_path(
        path: str,
        request: Request,
        _credentials=Depends(bearer_scheme),
    ):
        return await forward_request(service_name, f"/{path}", request)

    proxy_root.__name__ = f"{service_name}_root"
    proxy_path.__name__ = f"{service_name}_path"

    methods = ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]

    router.add_api_route(
        public_prefix,
        proxy_root,
        methods=methods,
        tags=[tag],
        summary=f"{tag} — root endpoint",
    )

    router.add_api_route(
        f"{public_prefix}/{{path:path}}",
        proxy_path,
        methods=methods,
        tags=[tag],
        summary=f"{tag} — proxy endpoint",
    )


for service_name, service in SERVICES.items():
    add_service_routes(
        service_name,
        service["prefix"],
        service["tag"],
    )
