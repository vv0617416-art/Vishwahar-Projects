from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.order import Order
from app.models.order_item import OrderItem
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.services.inventory_client import get_product, change_stock

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderResponse, status_code=201)
async def create_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    token = user["token"]
    items = []
    total = Decimal("0.00")

    for item in data.items:
        product = await get_product(item.product_id, token)

        if product["is_deleted"]:
            raise HTTPException(409, "Product is unavailable")

        if product["available_stock"] < item.quantity:
            raise HTTPException(
                409,
                f"Insufficient stock for {product['name']}",
            )

        unit_price = Decimal(str(product["price"]))
        subtotal = unit_price * item.quantity
        total += subtotal

        items.append({
            "product_id": product["id"],
            "product_name": product["name"],
            "quantity": item.quantity,
            "unit_price": unit_price,
            "subtotal": subtotal,
        })

    order = Order(
        user_id=user["user_id"],
        status="Pending",
        total_amount=total,
        items=[OrderItem(**item) for item in items],
    )

    db.add(order)
    db.commit()
    db.refresh(order)

    return db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order.id)
    )


@router.get("", response_model=list[OrderResponse])
def list_orders(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    stmt = select(Order).options(selectinload(Order.items))

    if user["role"] != "Admin":
        stmt = stmt.where(Order.user_id == user["user_id"])

    return list(
        db.scalars(stmt.order_by(Order.id.desc())).all()
    )


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    order = db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order_id)
    )

    if not order:
        raise HTTPException(404, "Order not found")

    if user["role"] != "Admin" and order.user_id != user["user_id"]:
        raise HTTPException(403, "Access denied")

    return order


@router.patch("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    order = db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order_id)
        .with_for_update()
    )

    if not order:
        raise HTTPException(404, "Order not found")

    if data.status == "Confirmed":
        if order.status != "Pending":
            raise HTTPException(409, "Only pending orders can be confirmed")

        token = user["token"]
        deducted = []

        try:
            for item in order.items:
                await change_stock(
                    item.product_id,
                    -item.quantity,
                    f"Order {order.id} confirmed",
                    token,
                )
                deducted.append(item)

            order.status = "Confirmed"
            db.commit()

        except Exception:
            # Compensate for stock changes if confirmation fails.
            for item in reversed(deducted):
                try:
                    await change_stock(
                        item.product_id,
                        item.quantity,
                        f"Rollback order {order.id}",
                        token,
                    )
                except Exception:
                    # In production, record failed compensation for retry.
                    pass

            db.rollback()
            raise

    elif data.status == "Cancelled":
        if order.status == "Cancelled":
            return order

        if order.status == "Pending":
            order.status = "Cancelled"
            db.commit()

        elif order.status == "Confirmed":
            if user["role"] != "Admin" and order.user_id != user["user_id"]:
                raise HTTPException(403, "Access denied")

            restored = []

            try:
                for item in order.items:
                    await change_stock(
                        item.product_id,
                        item.quantity,
                        f"Order {order.id} cancelled",
                        user["token"],
                    )
                    restored.append(item)

                order.status = "Cancelled"
                db.commit()

            except Exception:
                # Attempt to reverse partial stock restoration.
                for item in reversed(restored):
                    try:
                        await change_stock(
                            item.product_id,
                            -item.quantity,
                            f"Rollback cancellation {order.id}",
                            user["token"],
                        )
                    except Exception:
                        pass

                db.rollback()
                raise

        else:
            raise HTTPException(
                409,
                f"Cannot cancel order with status {order.status}",
            )

    elif data.status == "Completed":
        if user["role"] != "Admin":
            raise HTTPException(403, "Only Admin can complete orders")

        if order.status != "Confirmed":
            raise HTTPException(
                409,
                "Only confirmed orders can be completed",
            )

        order.status = "Completed"
        db.commit()

    db.refresh(order)

    return db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order.id)
    )