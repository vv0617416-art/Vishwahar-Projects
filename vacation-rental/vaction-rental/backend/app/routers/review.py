from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from datetime import date

from app.core.database import get_db

from app.core.dependencies import (
    get_current_user
)

from app.models.review import Review
from app.models.booking import Booking
from app.models.property import Property
from app.models.user import User

from app.schemas.review import (
    ReviewCreate
)

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)

@router.post("/")
def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    # CHECK BOOKING EXISTS
    booking = db.query(Booking).filter(
        Booking.id == review_data.booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # ONLY BOOKING OWNER CAN REVIEW
    if booking.guest_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # HOST CANNOT REVIEW OWN PROPERTY
    property_item = db.query(Property).filter(
        Property.id == booking.property_id
    ).first()

    if property_item and property_item.host_id == current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Host cannot review own property"
        )

    # ONLY COMPLETED STAY CAN REVIEW
    if booking.check_out_date > date.today():
        raise HTTPException(
            status_code=400,
            detail="Stay not completed yet"
        )

    # ONLY CONFIRMED BOOKINGS
    if booking.status not in ("confirmed", "completed"):
        raise HTTPException(
            status_code=400,
            detail="Invalid booking status"
        )

    # ONE REVIEW PER BOOKING
    existing_review = db.query(Review).filter(
        Review.booking_id == booking.id
    ).first()

    if existing_review:
        raise HTTPException(
            status_code=400,
            detail="Review already submitted"
        )

    # RATING VALIDATION
    if review_data.rating < 1 or review_data.rating > 5:
        raise HTTPException(
            status_code=400,
            detail="Rating must be between 1 and 5"
        )

    # CREATE REVIEW
    review = Review(
        property_id=booking.property_id,
        guest_id=current_user.id,
        booking_id=booking.id,
        rating=review_data.rating,
        comment=review_data.comment
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return {
        "message": "Review added successfully"
    }


@router.get("/property/{property_id}")
def get_property_reviews(
    property_id: int,
    db: Session = Depends(get_db)
):

    reviews = db.query(Review).filter(
        Review.property_id == property_id
    ).all()

    if not reviews:
        return {
            "average_rating": 0,
            "total_reviews": 0,
            "reviews": []
        }

    total_rating = sum(review.rating for review in reviews)
    average_rating = total_rating / len(reviews)

    review_list = []
    for r in reviews:
        guest = db.query(User).filter(User.id == r.guest_id).first()
        review_list.append({
            "id": r.id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at,
            "guest_email": guest.email if guest else "Anonymous",
        })

    return {
        "average_rating": round(average_rating, 1),
        "total_reviews": len(reviews),
        "reviews": review_list
    }


# DELETE REVIEW (admin or review owner)
@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    review = db.query(Review).filter(
        Review.id == review_id
    ).first()

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    # FIX: was review.user_id (wrong field) - correct is review.guest_id
    if review.guest_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    db.delete(review)
    db.commit()

    return {"message": "Review deleted"}
