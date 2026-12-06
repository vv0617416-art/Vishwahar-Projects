
import requests

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    require_role,
    get_access_token
)

from app.models.order import Order
from app.models.order_item import OrderItem

from app.schemas.order import (
    OrderCreate,
    OrderResponse,
    OrderStatusUpdate
)


router = APIRouter(
    prefix="/orders",
    tags=["Order Management"]
)


# Release Reserved Stock
def release_reserved_stock(
    product_id: int,
    quantity: int,
    token: str
):
    try:
        response = requests.post(
            f"{settings.INVENTORY_SERVICE_URL}/inventory/release",
            json={
                "product_id": product_id,
                "quantity": quantity
            },
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=10
        )
        response.raise_for_status()

    except requests.RequestException:
        raise HTTPException(
            status_code=503,
            detail="Inventory Service is unavailable or stock release failed"
        )


# Create Order
@router.post("/", response_model=OrderResponse)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Customer")),
    access_token: str = Depends(get_access_token)
):
    reserved_items = []
    order_items = []
    total_amount = 0

    try:
        for item in order_data.items:

            product_response = requests.get(
                f"{settings.PRODUCT_SERVICE_URL}/products/{item.product_id}",
                headers={
                    "Authorization": f"Bearer {access_token}"
                },
                timeout=10
            )

            if product_response.status_code != 200:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product {item.product_id} not found"
                )

            product = product_response.json()

            stock_response = requests.post(
                f"{settings.INVENTORY_SERVICE_URL}/inventory/reserve",
                json={
                    "product_id": item.product_id,
                    "quantity": item.quantity
                },
                headers={
                    "Authorization": f"Bearer {access_token}"
                },
                timeout=10
            )

            if stock_response.status_code != 200:
                raise HTTPException(
                    status_code=400,
                    detail=stock_response.json().get(
                        "detail",
                        "Stock reservation failed"
                    )
                )

            reserved_items.append({
                "product_id": item.product_id,
                "quantity": item.quantity
            })

            unit_price = float(product["price"])
            subtotal = unit_price * item.quantity
            total_amount += subtotal

            order_items.append(
                OrderItem(
                    product_id=item.product_id,
                    quantity=item.quantity,
                    unit_price=unit_price,
                    subtotal=subtotal
                )
            )

        new_order = Order(
            customer_id=current_user["id"],
            total_amount=total_amount,
            status="Pending",
            shipping_address=order_data.shipping_address,
            items=order_items
        )

        db.add(new_order)
        db.commit()
        db.refresh(new_order)

        return new_order

    except HTTPException:
        db.rollback()

        for reserved in reversed(reserved_items):
            try:
                release_reserved_stock(
                    reserved["product_id"],
                    reserved["quantity"],
                    access_token
                )
            except HTTPException:
                pass

        raise

    except requests.RequestException:
        db.rollback()

        for reserved in reversed(reserved_items):
            try:
                release_reserved_stock(
                    reserved["product_id"],
                    reserved["quantity"],
                    access_token
                )
            except HTTPException:
                pass

        raise HTTPException(
            status_code=503,
            detail="Product or Inventory Service is unavailable"
        )

    except Exception:
        db.rollback()

        for reserved in reversed(reserved_items):
            try:
                release_reserved_stock(
                    reserved["product_id"],
                    reserved["quantity"],
                    access_token
                )
            except HTTPException:
                pass

        raise HTTPException(
            status_code=500,
            detail="Order creation failed"
        )


# Get My Orders - Customer
@router.get("/my", response_model=list[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Customer"))
):
    return (
        db.query(Order)
        .filter(Order.customer_id == current_user["id"])
        .order_by(Order.id.desc())
        .all()
    )


# Get All Orders - Admin
@router.get("/", response_model=list[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    return (
        db.query(Order)
        .order_by(Order.id.desc())
        .all()
    )


# Get Order By ID - Owner or Admin
@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if (
        current_user["role"] != "Admin"
        and order.customer_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this order"
        )

    return order


# Update Order Status - Admin
@router.put("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin")),
    access_token: str = Depends(get_access_token)
):
    allowed_statuses = [
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {allowed_statuses}"
        )

    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.status in ["Delivered", "Cancelled"]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot update an order with status {order.status}"
        )

    if status_data.status == "Cancelled":

        if order.status == "Shipped":
            raise HTTPException(
                status_code=400,
                detail="A shipped order cannot be cancelled"
            )

        for item in order.items:
            release_reserved_stock(
                item.product_id,
                item.quantity,
                access_token
            )

    order.status = status_data.status

    db.commit()
    db.refresh(order)

    return order
