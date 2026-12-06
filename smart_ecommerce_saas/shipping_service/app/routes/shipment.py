import secrets
from datetime import datetime

import requests
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import get_current_user, require_role
from app.models.shipment import Shipment
from app.schemas.shipment import (
    ShipmentCreate,
    ShipmentStatusUpdate,
    ShipmentResponse
)


router = APIRouter(
    prefix="/shipments",
    tags=["Shipping Management"]
)


# Create Shipment
@router.post("/", response_model=ShipmentResponse, status_code=201)
def create_shipment(
    shipment_data: ShipmentCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Customer"))
):
    existing_shipment = db.query(Shipment).filter(
        Shipment.order_id == shipment_data.order_id
    ).first()

    if existing_shipment:
        raise HTTPException(
            status_code=400,
            detail="Shipment already exists for this order"
        )

    token = request.headers.get("Authorization")

    try:
        response = requests.get(
            f"{settings.ORDER_SERVICE_URL}/orders/{shipment_data.order_id}",
            headers={"Authorization": token},
            timeout=10
        )
    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Order Service is unavailable"
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail="Unable to verify order"
        )

    order = response.json()

    if order.get("customer_id") != current_user["id"]:
        if current_user["role"] != "Admin":
            raise HTTPException(
                status_code=403,
                detail="You cannot create shipment for this order"
            )

    if order.get("status") not in ["Confirmed", "Shipped"]:
        raise HTTPException(
            status_code=400,
            detail="Shipment can only be created for confirmed orders"
        )

    shipment = Shipment(
        order_id=shipment_data.order_id,
        customer_id=order["customer_id"],
        tracking_number=f"TRK-{secrets.token_hex(6).upper()}",
        courier_name=shipment_data.courier_name,
        shipping_address=shipment_data.shipping_address,
        status="Processing",
        estimated_delivery=shipment_data.estimated_delivery
    )

    db.add(shipment)
    db.commit()
    db.refresh(shipment)

    return shipment


# Get My Shipments
@router.get("/my", response_model=list[ShipmentResponse])
def get_my_shipments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Customer"))
):
    return db.query(Shipment).filter(
        Shipment.customer_id == current_user["id"]
    ).order_by(Shipment.created_at.desc()).all()


# Get All Shipments - Admin
@router.get("/", response_model=list[ShipmentResponse])
def get_all_shipments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    return db.query(Shipment).order_by(
        Shipment.created_at.desc()
    ).all()


# Track Shipment
@router.get("/track/{tracking_number}", response_model=ShipmentResponse)
def track_shipment(
    tracking_number: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    shipment = db.query(Shipment).filter(
        Shipment.tracking_number == tracking_number
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    if (
        current_user["role"] != "Admin"
        and shipment.customer_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this shipment"
        )

    return shipment


# Get Shipment By ID
@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    shipment = db.query(Shipment).filter(
        Shipment.id == shipment_id
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    if (
        current_user["role"] != "Admin"
        and shipment.customer_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this shipment"
        )

    return shipment


# Update Shipment Status - Admin
@router.put("/{shipment_id}/status", response_model=ShipmentResponse)
def update_shipment_status(
    shipment_id: int,
    status_data: ShipmentStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    shipment = db.query(Shipment).filter(
        Shipment.id == shipment_id
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    allowed_statuses = [
        "Processing",
        "Shipped",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Failed",
        "Returned"
    ]

    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid shipment status"
        )

    if shipment.status == "Delivered":
        raise HTTPException(
            status_code=400,
            detail="Delivered shipment cannot be updated"
        )

    shipment.status = status_data.status

    if status_data.status == "Shipped":
        shipment.shipped_at = datetime.utcnow()

    if status_data.status == "Delivered":
        shipment.delivered_at = datetime.utcnow()

    db.commit()
    db.refresh(shipment)

    return shipment