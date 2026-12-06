
import httpx

from fastapi import (
    APIRouter,
    Request,
    HTTPException,
    Header,
    Depends
)
from fastapi.responses import Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from pydantic import BaseModel, EmailStr, Field
from typing import Literal

from app.core.config import SERVICE_URLS


router = APIRouter()
security = HTTPBearer()





class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "Customer"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: str


# PLAN SCHEMAS

class PlanCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = None
    price: float = Field(gt=0)
    duration: Literal["Monthly", "Yearly"]
    features: list[str]


class PlanUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2)
    description: str | None = None
    price: float | None = Field(default=None, gt=0)
    duration: Literal["Monthly", "Yearly"] | None = None
    features: list[str] | None = None


# SUBSCRIPTION SCHEMA

class SubscriptionCreate(BaseModel):
    plan_id: int


# PAYMENT SCHEMA

class PaymentCreate(BaseModel):
    subscription_id: int


# NOTIFICATION SCHEMA

class NotificationCreate(BaseModel):
    customer_id: int | None = None
    recipient_role: Literal["Customer", "Admin"] = "Customer"
    title: str
    message: str
    notification_type: str



async def forward_request(
    service: str,
    path: str,
    request: Request
):
    service_url = SERVICE_URLS.get(service)

    if not service_url:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    target_url = f"{service_url}/{path}"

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
        async with httpx.AsyncClient() as client:
            service_response = await client.request(
                method=request.method,
                url=target_url,
                params=request.query_params,
                content=await request.body(),
                headers=headers,
                timeout=30.0
            )

        return Response(
            content=service_response.content,
            status_code=service_response.status_code,
            headers={
                "content-type": service_response.headers.get(
                    "content-type",
                    "application/json"
                )
            }
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail=f"{service} service is unavailable"
        )


# =====================================
# AUTH SERVICE - PORT 8001
# =====================================

@router.post("/auth/register", tags=["Authentication"])
async def register(
    request: Request,
    data: UserRegister
):
    return await forward_request(
        "auth", "auth/register", request
    )


@router.post("/auth/login", tags=["Authentication"])
async def login(
    request: Request,
    data: UserLogin
):
    return await forward_request(
        "auth", "auth/login", request
    )


@router.get("/auth/me", tags=["Authentication"])
async def get_profile(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "auth", "auth/me", request
    )


@router.put("/auth/me", tags=["Authentication"])
async def update_profile(
    request: Request,
    data: UserUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "auth", "auth/me", request
    )


@router.get("/auth/customers", tags=["Authentication"])
async def get_customers(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "auth", "auth/customers", request
    )




@router.post("/plans/", tags=["Subscription Plans"])
async def create_plan(
    request: Request,
    data: PlanCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "plans", "plans/", request
    )


@router.get("/plans/", tags=["Subscription Plans"])
async def get_plans(request: Request):
    return await forward_request(
        "plans", "plans/", request
    )


@router.get("/plans/{plan_id}", tags=["Subscription Plans"])
async def get_plan(
    plan_id: int,
    request: Request
):
    return await forward_request(
        "plans", f"plans/{plan_id}", request
    )


@router.put("/plans/{plan_id}", tags=["Subscription Plans"])
async def update_plan(
    plan_id: int,
    request: Request,
    data: PlanUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "plans", f"plans/{plan_id}", request
    )


@router.patch(
    "/plans/{plan_id}/deactivate",
    tags=["Subscription Plans"]
)
async def deactivate_plan(
    plan_id: int,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "plans", f"plans/{plan_id}/deactivate", request
    )



@router.post("/subscriptions/", tags=["Subscriptions"])
async def create_subscription(
    request: Request,
    data: SubscriptionCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "subscriptions", "subscriptions/", request
    )


@router.get("/subscriptions/", tags=["Subscriptions"])
async def get_subscriptions(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "subscriptions", "subscriptions/", request
    )


@router.get(
    "/subscriptions/admin/all",
    tags=["Subscriptions"]
)
async def get_all_subscriptions(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "subscriptions", "subscriptions/admin/all", request
    )


@router.get(
    "/subscriptions/{subscription_id}",
    tags=["Subscriptions"]
)
async def get_subscription(
    subscription_id: int,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "subscriptions",
        f"subscriptions/{subscription_id}",
        request
    )


@router.patch(
    "/subscriptions/{subscription_id}/cancel",
    tags=["Subscriptions"]
)
async def cancel_subscription(
    subscription_id: int,
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "subscriptions",
        f"subscriptions/{subscription_id}/cancel",
        request
    )


@router.post(
    "/subscriptions/internal/{subscription_id}/activate",
    tags=["Subscriptions"]
)
async def activate_subscription(
    subscription_id: int,
    request: Request,
    x_internal_token: str = Header(...)
):
    return await forward_request(
        "subscriptions",
        f"subscriptions/internal/{subscription_id}/activate",
        request
    )




@router.post("/payments/checkout", tags=["Payments"])
async def create_checkout(
    request: Request,
    data: PaymentCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "payments", "payments/checkout", request
    )


@router.post("/payments/webhook", tags=["Payments"])
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(
        ...,
        alias="Stripe-Signature"
    )
):
    return await forward_request(
        "payments", "payments/webhook", request
    )


@router.get("/payments/", tags=["Payments"])
async def get_payments(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "payments", "payments/", request
    )


@router.get("/payments/admin/all", tags=["Payments"])
async def get_all_payments(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "payments", "payments/admin/all", request
    )




@router.post("/notifications/", tags=["Notifications"])
async def create_notification(
    request: Request,
    data: NotificationCreate
):
    return await forward_request(
        "notifications", "notifications/", request
    )




@router.get(
    "/notifications/admin",
    tags=["Notifications"]
)
async def get_admin_notifications(
    request: Request
):
    return await forward_request(
        "notifications",
        "notifications/admin",
        request
    )




@router.get(
    "/notifications/{customer_id}",
    tags=["Notifications"]
)
async def get_notifications(
    customer_id: int,
    request: Request
):
    return await forward_request(
        "notifications",
        f"notifications/{customer_id}",
        request
    )




@router.patch(
    "/notifications/{notification_id}/read",
    tags=["Notifications"]
)
async def mark_notification_read(
    notification_id: int,
    request: Request
):
    return await forward_request(
        "notifications",
        f"notifications/{notification_id}/read",
        request
    )




@router.get(
    "/analytics/dashboard",
    tags=["Analytics"]
)
async def get_analytics_dashboard(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    return await forward_request(
        "analytics", "analytics/dashboard", request
    )
