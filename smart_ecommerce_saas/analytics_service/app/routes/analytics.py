from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.dependencies import require_role
from app.services.analytics_service import get_analytics


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics Management"]
)

security = HTTPBearer()


# Complete Analytics Dashboard
@router.get("/dashboard")
def get_dashboard(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: dict = Depends(require_role("Admin"))
):
    try:
        token = credentials.credentials

        return get_analytics(token)

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Analytics error: {str(error)}"
        )


# Business Overview
@router.get("/overview")
def get_overview(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: dict = Depends(require_role("Admin"))
):
    token = credentials.credentials

    data = get_analytics(token)

    return data["overview"]


# Order Analytics
@router.get("/orders")
def get_order_analytics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: dict = Depends(require_role("Admin"))
):
    token = credentials.credentials

    data = get_analytics(token)

    return data["order_summary"]


# Payment Analytics
@router.get("/payments")
def get_payment_analytics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: dict = Depends(require_role("Admin"))
):
    token = credentials.credentials

    data = get_analytics(token)

    return data["payment_summary"]


# Shipment Analytics
@router.get("/shipments")
def get_shipment_analytics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: dict = Depends(require_role("Admin"))
):
    token = credentials.credentials

    data = get_analytics(token)

    return data["shipment_summary"]