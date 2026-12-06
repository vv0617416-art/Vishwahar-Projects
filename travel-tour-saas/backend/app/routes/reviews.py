from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.review import Review
from app.models.booking import Booking
from app.models.customer import Customer
from app.models.user import User
from app.core.deps import get_current_user
from app.schemas.review import ReviewCreate, ReviewResponse


router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)




@router.post("/", response_model=ReviewResponse)
def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only customers can create reviews
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can create reviews"
        )

   

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == review_data.booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )



    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

  

    if customer.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can review only your own booking"
        )

 

    if booking.booking_status != "Completed":
        raise HTTPException(
            status_code=400,
            detail="Review can be submitted only after tour completion"
        )

  

    existing_review = (
        db.query(Review)
        .filter(
            Review.customer_id == customer.id,
            Review.tour_package_id == booking.tour_package_id
        )
        .first()
    )

    if existing_review:
        raise HTTPException(
            status_code=400,
            detail="Review already submitted for this tour"
        )

   

    review = Review(
        customer_id=customer.id,
        tour_package_id=booking.tour_package_id,
        rating=review_data.rating,
        comment=review_data.comment
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return review




@router.get("/", response_model=list[ReviewResponse])
def get_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Super admin can see all reviews
    if current_user.role == "super_admin":
        return (
            db.query(Review)
            .all()
        )

    # Agency users can see reviews from their organization
    if current_user.role in [
        "agency_admin",
        "travel_agent"
    ]:

        reviews = (
            db.query(Review)
            .join(
                Customer,
                Review.customer_id == Customer.id
            )
            .filter(
                Customer.organization_id
                == current_user.organization_id
            )
            .all()
        )

        return reviews

    # Customer can see reviews from own profile
    if current_user.role == "customer":

        customer = (
            db.query(Customer)
            .filter(
                Customer.user_id == current_user.id
            )
            .first()
        )

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Customer profile not found"
            )

        return (
            db.query(Review)
            .filter(
                Review.customer_id == customer.id
            )
            .all()
        )

    raise HTTPException(
        status_code=403,
        detail="Not authorized"
    )



@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):



    if current_user.role not in [
        "agency_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

 

    review = (
        db.query(Review)
        .filter(
            Review.id == review_id
        )
        .first()
    )

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

   

    if current_user.role == "agency_admin":

        customer = (
            db.query(Customer)
            .filter(
                Customer.id == review.customer_id
            )
            .first()
        )

        if not customer:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Review belongs to another organization"
            )

  

    db.delete(review)
    db.commit()

    return {
        "message": "Review deleted successfully"
    }