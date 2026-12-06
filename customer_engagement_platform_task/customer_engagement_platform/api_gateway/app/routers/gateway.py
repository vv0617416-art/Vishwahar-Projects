from fastapi import APIRouter, Request

from app.core.config import (
    AUTH_SERVICE_URL,
    CUSTOMER_SERVICE_URL,
    SALES_SERVICE_URL,
    ACTIVITY_SERVICE_URL,
    NOTIFICATION_SERVICE_URL,
    ANALYTICS_SERVICE_URL,
)
from app.services.gateway import forward_request

router = APIRouter(tags=["API Gateway"])

HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"]


def create_proxy_handler(service_url: str, upstream_prefix: str):
    async def proxy_root(request: Request):
        return await forward_request(
            request=request,
            service_url=service_url,
            path=f"{upstream_prefix}/",
        )

    async def proxy_path(path: str, request: Request):
        return await forward_request(
            request=request,
            service_url=service_url,
            path=f"{upstream_prefix}/{path}",
        )

    return proxy_root, proxy_path


def add_proxy_routes(
    prefix: str,
    service_url: str,
    upstream_prefix: str,
):
    proxy_root, proxy_path = create_proxy_handler(
        service_url,
        upstream_prefix,
    )

    router.add_api_route(
        f"/{prefix}",
        proxy_root,
        methods=HTTP_METHODS,
        include_in_schema=False,
    )

    router.add_api_route(
        f"/{prefix}/",
        proxy_root,
        methods=HTTP_METHODS,
        include_in_schema=False,
    )

    for method in HTTP_METHODS:
        router.add_api_route(
            f"/{prefix}/{{path:path}}",
            proxy_path,
            methods=[method],
            name=f"{prefix}_{method.lower()}_gateway",
        )




# Auth-service administration/team endpoints live outside the /auth prefix.
@router.get("/admin/users/", name="admin_list_users_via_gateway")
async def admin_list_users_via_gateway(request: Request):
    return await forward_request(request=request, service_url=AUTH_SERVICE_URL, path="/admin/users/")

@router.patch("/admin/users/{user_id}", name="admin_update_user_via_gateway")
async def admin_update_user_via_gateway(user_id: int, request: Request):
    return await forward_request(request=request, service_url=AUTH_SERVICE_URL, path=f"/admin/users/{user_id}")

@router.get("/team/members", name="team_members_via_gateway")
async def team_members_via_gateway(request: Request):
    return await forward_request(request=request, service_url=AUTH_SERVICE_URL, path="/team/members")


# Explicit notification list endpoint.
# Keeps query parameters and Authorization headers through the proxy.
@router.get(
    "/notifications/",
    name="list_notifications_via_gateway",
)
async def list_notifications_via_gateway(request: Request):
    return await forward_request(
        request=request,
        service_url=NOTIFICATION_SERVICE_URL,
        path="/notifications/",
    )


add_proxy_routes("auth", AUTH_SERVICE_URL, "auth")
add_proxy_routes("customers", CUSTOMER_SERVICE_URL, "customers")
add_proxy_routes("deals", SALES_SERVICE_URL, "deals")
add_proxy_routes("activities", ACTIVITY_SERVICE_URL, "activities")
add_proxy_routes("notifications", NOTIFICATION_SERVICE_URL, "notifications")
add_proxy_routes("analytics", ANALYTICS_SERVICE_URL, "analytics")
