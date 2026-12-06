from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.core.dependencies import admin_required

from app.models.user import User
from app.models.product import Product
from app.models.rental_order import RentalOrder
from app.models.subscription import Subscription
from sqlalchemy import func


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

@router.get("/overview")
def analytics_overview(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    total_users = db.query(
        User
    ).count()

    total_products = db.query(
        Product
    ).count()

    total_rentals = db.query(
        RentalOrder
    ).count()

    active_subscriptions = db.query(
        Subscription
    ).filter(
        Subscription.status == "active"
    ).count()

    return {
        "total_users": total_users,
        "total_products": total_products,
        "total_rentals": total_rentals,
        "active_subscriptions": active_subscriptions
    }
@router.get("/revenue")
def revenue_analytics(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    rentals = db.query(
        RentalOrder
    ).all()

    total_revenue = sum(
        rental.total_amount
        for rental in rentals
    )

    return {
        "total_revenue": total_revenue,
        "total_rentals": len(rentals)
    }    
@router.get("/top-products")
def top_products(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    results = (
        db.query(
            Product.name,
            func.count(
                RentalOrder.id
            ).label("rental_count")
        )
        .join(
            RentalOrder,
            Product.id == RentalOrder.product_id
        )
        .group_by(
            Product.id,
            Product.name
        )
        .order_by(
            func.count(
                RentalOrder.id
            ).desc()
        )
        .limit(10)
        .all()
    )

    return [
        {
            "product_name": item.name,
            "rental_count": item.rental_count
        }
        for item in results
    ]
@router.get("/top-customers")
def top_customers(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    results = (
        db.query(
            User.email,
            func.count(
                RentalOrder.id
            ).label("rental_count")
        )
        .join(
            RentalOrder,
            User.id == RentalOrder.user_id
        )
        .group_by(
            User.id,
            User.email
        )
        .order_by(
            func.count(
                RentalOrder.id
            ).desc()
        )
        .limit(10)
        .all()
    )

    return [
        {
            "customer_email": item.email,
            "rental_count": item.rental_count
        }
        for item in results
    ]