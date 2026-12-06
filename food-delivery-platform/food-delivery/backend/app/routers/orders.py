from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.user import (
    User, Cart, CartItem, MenuItem, Restaurant,
    Order, OrderItem, Payment, UserRole, OrderStatus, PaymentStatus
)
from app.schemas.schemas import OrderCreate, OrderOut, OrderStatusUpdate
import stripe
from app.core.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY

router = APIRouter(prefix="/orders", tags=["Orders"])

# ─── Customer: Place Order from Cart ─────────────────────────────────────────
@router.post("", response_model=OrderOut, status_code=201)
def place_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        raise HTTPException(400, "Cart is empty")
    
    items = db.query(CartItem).options(joinedload(CartItem.menu_item)).filter(CartItem.cart_id == cart.id).all()
    if not items:
        raise HTTPException(400, "Cart is empty")

    # Validate all items & group by restaurant
    restaurant_ids = set()
    for ci in items:
        if not ci.menu_item:
            raise HTTPException(400, f"Menu item {ci.menu_item_id} not found")
        if not ci.menu_item.is_available:
            raise HTTPException(400, f"'{ci.menu_item.name}' is not available")
        restaurant_ids.add(ci.menu_item.restaurant_id)
    
    if len(restaurant_ids) > 1:
        raise HTTPException(400, "Cannot order from multiple restaurants in one order")
    
    restaurant_id = restaurant_ids.pop()
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(400, "Restaurant is not active")

    # Calculate total
    total = sum(ci.menu_item.price * ci.quantity for ci in items)
    total = round(total, 2)

    # Create order
    order = Order(
        user_id=current_user.id,
        restaurant_id=restaurant_id,
        total_amount=total,
        status=OrderStatus.pending,
        payment_status=PaymentStatus.pending,
        delivery_address=data.delivery_address,
        notes=data.notes,
    )
    db.add(order)
    db.flush()

    for ci in items:
        oi = OrderItem(
            order_id=order.id,
            menu_item_id=ci.menu_item_id,
            quantity=ci.quantity,
            price=ci.menu_item.price,
            item_name=ci.menu_item.name,
        )
        db.add(oi)

    # Create Stripe Payment Intent
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(total * 100),  # cents
            currency="inr",
            metadata={"order_id": order.id, "user_id": current_user.id},
        )
        payment = Payment(
            order_id=order.id,
            stripe_payment_intent_id=intent.id,
            client_secret=intent.client_secret,
            status="pending",
            amount=total,
        )
        db.add(payment)
    except stripe.error.StripeError as e:
        db.rollback()
        raise HTTPException(402, f"Payment setup failed: {str(e)}")

    # Clear cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()
    db.refresh(order)
    return order

# ─── Confirm Payment ──────────────────────────────────────────────────────────
@router.post("/{order_id}/confirm-payment", response_model=OrderOut)
def confirm_payment(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(404, "Order not found")
    if order.payment_status == PaymentStatus.paid:
        raise HTTPException(400, "Order already paid")
    
    payment = db.query(Payment).filter(Payment.order_id == order_id).first()
    if not payment:
        raise HTTPException(404, "Payment record not found")
    
    try:
        intent = stripe.PaymentIntent.retrieve(payment.stripe_payment_intent_id)
        if intent.status == "succeeded":
            order.payment_status = PaymentStatus.paid
            order.status = OrderStatus.confirmed
            payment.status = "succeeded"
            db.commit()
            db.refresh(order)
            return order
        else:
            order.payment_status = PaymentStatus.failed
            payment.status = intent.status
            db.commit()
            raise HTTPException(402, f"Payment not completed. Status: {intent.status}")
    except stripe.error.StripeError as e:
        raise HTTPException(402, str(e))

# ─── Customer: List My Orders ─────────────────────────────────────────────────
@router.get("/my", response_model=List[OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    return (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

@router.get("/my/{order_id}", response_model=OrderOut)
def get_my_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.customer))
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.id == order_id, Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(404, "Order not found")
    return order

# ─── Restaurant Owner: View & Update Orders ───────────────────────────────────
@router.get("/restaurant/{restaurant_id}", response_model=List[OrderOut])
def restaurant_orders(
    restaurant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(404, "Restaurant not found")
    if restaurant.owner_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(403, "Not authorized")
    return (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .filter(Order.restaurant_id == restaurant_id)
        .order_by(Order.created_at.desc())
        .all()
    )

@router.put("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.restaurant_owner, UserRole.admin))
):
    order = db.query(Order).options(joinedload(Order.items), joinedload(Order.payment)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(404, "Order not found")
    
    restaurant = db.query(Restaurant).filter(Restaurant.id == order.restaurant_id).first()
    if restaurant.owner_id != current_user.id and current_user.role != UserRole.admin:
        raise HTTPException(403, "Not authorized")
    
    if order.payment_status != PaymentStatus.paid:
        raise HTTPException(400, "Cannot update status of unpaid order")
    
    # Validate transitions
    valid_transitions = {
        OrderStatus.confirmed: [OrderStatus.preparing, OrderStatus.canceled],
        OrderStatus.preparing: [OrderStatus.out_for_delivery],
        OrderStatus.out_for_delivery: [OrderStatus.delivered],
    }
    allowed = valid_transitions.get(order.status, [])
    if data.status not in allowed:
        raise HTTPException(400, f"Cannot transition from '{order.status}' to '{data.status}'")
    
    order.status = data.status
    db.commit()
    db.refresh(order)
    return order

# ─── Admin ────────────────────────────────────────────────────────────────────
@router.get("/admin/all", response_model=List[OrderOut])
def all_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.admin))
):
    return (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment))
        .order_by(Order.created_at.desc())
        .all()
    )
