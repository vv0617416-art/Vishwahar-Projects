from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.core.dependencies import get_current_user

from app.models.wishlist import Wishlist
from app.models.product import Product

router = APIRouter(
    prefix="/wishlist",
    tags=["Wishlist"]
)


@router.post("/add/{product_id}")
def add_to_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    existing = db.query(
        Wishlist
    ).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Already in wishlist"
        )

    wishlist = Wishlist(
        user_id=current_user.id,
        product_id=product_id
    )

    db.add(wishlist)
    db.commit()

    return {
        "message": "Added to wishlist"
    }


@router.get("/my-wishlist")
def my_wishlist(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return db.query(
        Wishlist
    ).filter(
        Wishlist.user_id == current_user.id
    ).all()


@router.delete("/remove/{product_id}")
def remove_from_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    item = db.query(
        Wishlist
    ).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Removed from wishlist"
    }