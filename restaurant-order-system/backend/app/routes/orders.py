from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_admin

from app.models.cart import Cart, CartItem
from app.models.menu import MenuItem
from app.models.order import Order, OrderItem
from app.models.user import User

from app.schemas.order import (
    OrderResponse,
    OrderStatusUpdate,
)

from app.services.email_service import send_email


router = APIRouter(
    prefix="/orders",
    tags=["Orders"],
)


ALLOWED_STATUSES = [
    "ORDER_PLACED",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "COMPLETED",
    "CANCELLED",
]


STATUS_TRANSITIONS = {
    "ORDER_PLACED": ["CONFIRMED", "CANCELLED"],
    "CONFIRMED": ["PREPARING", "CANCELLED"],
    "PREPARING": ["READY"],
    "READY": ["COMPLETED"],
    "COMPLETED": [],
    "CANCELLED": [],
}




@router.post(
    "",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get user's cart
    cart = (
        db.query(Cart)
        .filter(Cart.user_id == current_user.id)
        .first()
    )

    if not cart:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty",
        )

    # Check cart items
    cart_items = (
        db.query(CartItem)
        .filter(CartItem.cart_id == cart.id)
        .all()
    )

    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty",
        )

    total_amount = Decimal("0.00")

    order_items = []

    for cart_item in cart_items:

        # Check quantity
        if cart_item.quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid item quantity",
            )

        # Get menu item
        menu_item = (
            db.query(MenuItem)
            .filter(
                MenuItem.id == cart_item.menu_item_id
            )
            .first()
        )

        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Menu item not found",
            )

        # Check availability
        if not menu_item.is_available:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{menu_item.name} is unavailable",
            )

        price = Decimal(str(menu_item.price))

        subtotal = price * cart_item.quantity

        total_amount += subtotal

        order_items.append(
            {
                "menu_item_id": menu_item.id,
                "quantity": cart_item.quantity,
                "price": price,
                "subtotal": subtotal,
            }
        )

    # Create order
    order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        status="ORDER_PLACED",
    )

    db.add(order)
    db.flush()

    # Create order items
    for item in order_items:
        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=item["menu_item_id"],
            quantity=item["quantity"],
            price=item["price"],
            subtotal=item["subtotal"],
        )

        db.add(order_item)

    # Clear cart after order creation
    for cart_item in cart_items:
        db.delete(cart_item)

    db.commit()
    db.refresh(order)

    # Send order confirmation email
    send_email(
        to_email=current_user.email,
        subject=f"Order #{order.id} Confirmation",
        body=(
            f"Hello {current_user.name},\n\n"
            f"Your order #{order.id} has been placed successfully.\n\n"
            f"Order Total: ₹{order.total_amount}\n"
            f"Order Status: {order.status}\n\n"
            "Thank you for ordering with us."
        ),
    )

    return order




@router.get(
    "",
    response_model=list[OrderResponse],
)
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders




@router.get(
    "/admin/all",
    response_model=list[OrderResponse],
)
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    orders = (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders




@router.get(
    "/{order_id}",
    response_model=OrderResponse,
)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # User can only view own order
    if (
        current_user.role != "ADMIN"
        and order.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only access your own orders",
        )

    return order



@router.put(
    "/{order_id}/status",
    response_model=OrderResponse,
)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    new_status = status_data.status.upper()

    if new_status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order status",
        )

    allowed_next_statuses = STATUS_TRANSITIONS.get(
        order.status,
        [],
    )

    if new_status not in allowed_next_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Cannot change order status "
                f"from {order.status} to {new_status}"
            ),
        )

    order.status = new_status

    db.commit()
    db.refresh(order)

    return order



@router.post(
    "/{order_id}/cancel",
    response_model=OrderResponse,
)
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    
    if (
        current_user.role != "ADMIN"
        and order.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only cancel your own orders",
        )

    if order.status not in [
        "ORDER_PLACED",
        "CONFIRMED",
    ]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order cannot be cancelled at this stage",
        )

    order.status = "CANCELLED"

    db.commit()
    db.refresh(order)

    return order