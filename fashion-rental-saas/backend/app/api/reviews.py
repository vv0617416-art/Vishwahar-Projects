from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.core.dependencies import get_current_user

from app.models.review import Review
from app.models.product import Product

from app.schemas.review import ReviewCreate
from sqlalchemy import func

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)

@router.post("/create")
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    product = db.query(Product).filter(
        Product.id == data.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if data.rating < 1 or data.rating > 5:
        raise HTTPException(
            status_code=400,
            detail="Rating must be between 1 and 5"
        )

    review = Review(
        user_id=current_user.id,
        product_id=data.product_id,
        rating=data.rating,
        comment=data.comment
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return review
@router.get("/product/{product_id}")
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):

    reviews = db.query(
        Review
    ).filter(
        Review.product_id == product_id
    ).all()

    return reviews
@router.get("/product/{product_id}/rating")
def get_product_rating(
    product_id: int,
    db: Session = Depends(get_db)
):

    avg_rating = db.query(
        func.avg(Review.rating)
    ).filter(
        Review.product_id == product_id
    ).scalar()

    total_reviews = db.query(
        Review
    ).filter(
        Review.product_id == product_id
    ).count()

    return {
        "product_id": product_id,
        "average_rating": round(avg_rating, 1) if avg_rating else 0,
        "total_reviews": total_reviews
    }
@router.get("/my-reviews")
def my_reviews(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    reviews = db.query(
        Review
    ).filter(
        Review.user_id == current_user.id
    ).all()

    return reviews
@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    review = db.query(
        Review
    ).filter(
        Review.id == review_id,
        Review.user_id == current_user.id
    ).first()

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    db.delete(review)
    db.commit()

    return {
        "message": "Review deleted successfully"
    }