from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.property import Property
from app.models.booking import Booking
from app.models.review import Review

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

def require_admin(current_user=Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


# OVERVIEW STATS
@router.get("/stats")
def admin_stats(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    total_users = db.query(User).count()
    total_hosts = db.query(User).filter(User.role == "host").count()
    total_guests = db.query(User).filter(User.role == "guest").count()
    total_properties = db.query(Property).count()
    total_bookings = db.query(Booking).count()
    total_revenue = db.query(func.sum(Booking.total_amount)).filter(
        Booking.payment_status == "paid"
    ).scalar() or 0
    total_reviews = db.query(Review).count()

    return {
        "total_users": total_users,
        "total_hosts": total_hosts,
        "total_guests": total_guests,
        "total_properties": total_properties,
        "total_bookings": total_bookings,
        "total_revenue": total_revenue,
        "total_reviews": total_reviews,
    }


# LIST ALL USERS
@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "role": u.role,
            "created_at": u.created_at,
        }
        for u in users
    ]


# DELETE USER
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.role == "admin":
        raise HTTPException(status_code=400, detail="Cannot delete admin")
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}


# LIST ALL PROPERTIES
@router.get("/properties")
def list_properties(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    props = db.query(Property).all()
    return [
        {
            "id": p.id,
            "title": p.title,
            "location": p.location,
            "price_per_night": p.price_per_night,
            "host_id": p.host_id,
            "created_at": p.created_at,
        }
        for p in props
    ]


# DELETE PROPERTY
@router.delete("/properties/{property_id}")
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    db.delete(prop)
    db.commit()
    return {"message": "Property deleted"}


# LIST ALL BOOKINGS
@router.get("/bookings")
def list_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    bookings = db.query(Booking).all()
    return [
        {
            "id": b.id,
            "property_id": b.property_id,
            "guest_id": b.guest_id,
            "check_in_date": b.check_in_date,
            "check_out_date": b.check_out_date,
            "total_amount": b.total_amount,
            "status": b.status,
            "payment_status": b.payment_status,
            "created_at": b.created_at,
        }
        for b in bookings
    ]


# LIST ALL REVIEWS
@router.get("/reviews")
def list_reviews(
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    reviews = db.query(Review).all()
    return [
        {
            "id": r.id,
            "property_id": r.property_id,
            "guest_id": r.guest_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at,
        }
        for r in reviews
    ]


# DELETE REVIEW
@router.delete("/reviews/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_admin)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    db.delete(review)
    db.commit()
    return {"message": "Review deleted"}
