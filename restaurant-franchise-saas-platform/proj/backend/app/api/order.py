from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List

from app.db.deps import get_db
from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.customer_order import CustomerOrder
from app.models.order_item import OrderItem
from app.models.menu_item import MenuItem
from app.models.inventory import Inventory

from app.schemas.order import OrderCreate, OrderStatusUpdate
from app.services.email_service import send_email

router = APIRouter(prefix="/order", tags=["Orders"])


@router.post("/create")
async def create_order(
    order: OrderCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    require_role(current_user, ["customer"])

    new_order = CustomerOrder(
        customer_id=current_user["user_id"],
        branch_id=order.branch_id,
        total_amount=order.total_amount,
        payment_status="pending",
        order_status="pending"
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    if order.items:
        for item_data in order.items:
            order_item = OrderItem(
                order_id=new_order.id,
                menu_item_id=item_data.menu_item_id,
                quantity=item_data.quantity,
                price=item_data.price
            )
            db.add(order_item)
        db.commit()

    try:
        await send_email(
            current_user.get("email", "customer@example.com"),
            "Order Confirmation",
            f"Order #{new_order.id} created successfully.\nTotal Amount: ₹{new_order.total_amount}"
        )
    except Exception:
        pass  

    return {
        "message": "Order created successfully",
        "data": {
            "id": new_order.id,
            "customer_id": new_order.customer_id,
            "branch_id": new_order.branch_id,
            "total_amount": new_order.total_amount,
            "payment_status": new_order.payment_status,
            "order_status": new_order.order_status,
            "created_at": new_order.created_at
        }
    }


@router.get("/all")
def get_all_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    require_role(current_user, ["employee", "branch_manager", "franchise_owner"])
    orders = db.query(CustomerOrder).order_by(CustomerOrder.id.desc()).all()
    return orders


@router.get("/my-orders")
def get_my_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    require_role(current_user, ["customer"])
    orders = db.query(CustomerOrder).filter(
        CustomerOrder.customer_id == current_user["user_id"]
    ).order_by(CustomerOrder.id.desc()).all()
    return orders


@router.get("/{order_id}")
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(CustomerOrder).filter(CustomerOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.get("role") == "customer" and order.customer_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return order


@router.get("/{order_id}/items")
def get_order_items(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(CustomerOrder).filter(CustomerOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.get("role") == "customer" and order.customer_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()
    return items


@router.put("/{order_id}/status")
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    require_role(current_user, ["branch_manager", "employee", "franchise_owner"])

    order = db.query(CustomerOrder).filter(CustomerOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    valid_status = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"]
    if data.order_status not in valid_status:
        raise HTTPException(status_code=400, detail="Invalid order status")

    if data.order_status != "pending" and data.order_status != "cancelled":
        if order.payment_status != "paid":
            raise HTTPException(
                status_code=400,
                detail="Payment required before processing order"
            )

    order.order_status = data.order_status
    db.commit()
    db.refresh(order)

    return {
        "message": "Order status updated",
        "data": {
            "id": order.id,
            "order_status": order.order_status,
            "payment_status": order.payment_status
        }
    }


@router.delete("/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    require_role(current_user, ["customer", "franchise_owner"])

    order = db.query(CustomerOrder).filter(CustomerOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if current_user.get("role") == "customer" and order.customer_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    if order.order_status not in ["pending", "cancelled"]:
        raise HTTPException(status_code=400, detail="Cannot delete an order in progress")

    db.delete(order)
    db.commit()

    return {"message": "Order deleted successfully"}
