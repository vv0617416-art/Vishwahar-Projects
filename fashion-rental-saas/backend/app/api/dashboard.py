from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db

from app.core.dependencies import get_current_user, admin_required

from app.models.rental_order import RentalOrder
from app.models.subscription import Subscription
from app.models.consultation_booking import ConsultationBooking
from app.models.stylist import Stylist
from sqlalchemy import func
from app.models.payment import Payment
from app.models.product import Product

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("/customer")
def customer_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    active_rentals = db.query(
        RentalOrder
    ).filter(
        RentalOrder.user_id == current_user.id,
        RentalOrder.status == "active"
    ).count()

    rental_history = db.query(
        RentalOrder
    ).filter(
        RentalOrder.user_id == current_user.id
    ).count()

    upcoming_sessions = db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.customer_id == current_user.id,
        ConsultationBooking.status == "scheduled"
    ).count()

    subscription = db.query(
        Subscription
    ).filter(
        Subscription.user_id == current_user.id
    ).first()

    return {
        "active_rentals": active_rentals,
        "rental_history": rental_history,
        "upcoming_sessions": upcoming_sessions,
        "subscription": subscription.plan if subscription else None
    }
@router.get("/stylist")
def stylist_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    stylist = db.query(
        Stylist
    ).filter(
        Stylist.user_id == current_user.id
    ).first()

    if not stylist:
        return {
            "message": "Stylist profile not found"
        }

    upcoming_consultations = db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.stylist_id == stylist.id,
        ConsultationBooking.status == "scheduled"
    ).count()

    completed_consultations = db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.stylist_id == stylist.id,
        ConsultationBooking.status == "completed"
    ).count()

    total_bookings = db.query(
        ConsultationBooking
    ).filter(
        ConsultationBooking.stylist_id == stylist.id
    ).count()

    return {
        "stylist_id": stylist.id,
        "upcoming_consultations": upcoming_consultations,
        "completed_consultations": completed_consultations,
        "total_bookings": total_bookings
    }
@router.get("/admin")
def admin_dashboard(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    total_revenue = db.query(
        func.sum(Payment.amount)
    ).scalar() or 0

    active_rentals = db.query(
        RentalOrder
    ).filter(
        RentalOrder.status == "active"
    ).count()

    total_products = db.query(
        Product
    ).count()

    total_customers = db.query(
        Subscription.user_id
    ).distinct().count()

    return {
        "total_revenue": total_revenue,
        "active_rentals": active_rentals,
        "total_products": total_products,
        "total_customers": total_customers
    }