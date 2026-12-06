from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin

from app.models.order import Order, OrderItem
from app.models.payment import Payment
from app.models.menu import MenuItem
from app.models.reservation import Reservation
from app.models.user import User


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)



@router.get(
    "/dashboard",
)
def get_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):


    total_orders = (
        db.query(func.count(Order.id))
        .scalar()
    )



    total_revenue = (
        db.query(
            func.coalesce(
                func.sum(Payment.amount),
                0
            )
        )
        .filter(
            Payment.status == "PAID"
        )
        .scalar()
    )


    orders_by_status = (
        db.query(
            Order.status,
            func.count(Order.id).label("count"),
        )
        .group_by(Order.status)
        .all()
    )

    status_counts = {
        status: count
        for status, count in orders_by_status
    }

   

    top_item = (
        db.query(
            MenuItem.id,
            MenuItem.name,
            func.sum(
                OrderItem.quantity
            ).label("total_quantity"),
        )
        .join(
            OrderItem,
            OrderItem.menu_item_id == MenuItem.id,
        )
        .join(
            Order,
            Order.id == OrderItem.order_id,
        )
        .filter(
            Order.status != "CANCELLED"
        )
        .group_by(
            MenuItem.id,
            MenuItem.name,
        )
        .order_by(
            func.sum(
                OrderItem.quantity
            ).desc()
        )
        .first()
    )

    if top_item:
        top_selling_item = {
            "menu_item_id": top_item.id,
            "name": top_item.name,
            "total_quantity": top_item.total_quantity,
        }
    else:
        top_selling_item = None

  

    total_reservations = (
        db.query(
            func.count(Reservation.id)
        )
        .scalar()
    )

    

    return {
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "orders_by_status": status_counts,
        "top_selling_item": top_selling_item,
        "total_reservations": total_reservations,
    }