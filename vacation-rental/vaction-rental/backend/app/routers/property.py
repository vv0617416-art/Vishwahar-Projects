from typing import Optional
from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.schemas.property import (
    PropertyCreate
)

from app.models.property import Property
from app.models.booking import Booking
from app.models.property_image import PropertyImage
from app.models.review import Review

from app.core.database import get_db

from app.core.dependencies import (
    get_current_user
)

from app.core.role_check import (
    require_host
)

router = APIRouter(
    prefix="/properties",
    tags=["Properties"]
)

# CREATE PROPERTY
@router.post("/")
def create_property(
    property_data: PropertyCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    require_host(current_user)

    new_property = Property(
        host_id=current_user.id,
        title=property_data.title,
        description=property_data.description,
        location=property_data.location,
        price_per_night=property_data.price_per_night,
        max_guests=property_data.max_guests
    )

    db.add(new_property)
    db.commit()
    db.refresh(new_property)

    return {
        "message": "Property created",
        "property": {
            "id": new_property.id,
            "title": new_property.title,
            "location": new_property.location,
            "price_per_night": new_property.price_per_night,
            "max_guests": new_property.max_guests,
            "description": new_property.description,
        }
    }

# GET ALL PROPERTIES WITH SEARCH & FILTER
@router.get("/")
def get_properties(
    location: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    guests: Optional[int] = None,
    check_in: Optional[date] = None,
    check_out: Optional[date] = None,
    page: int = 1,
    limit: int = 10,
    db: Session = Depends(get_db)
):

    query = db.query(Property)

    # LOCATION SEARCH
    if location:
        query = query.filter(
            Property.location.ilike(f"%{location}%")
        )

    # PRICE FILTER
    if min_price:
        query = query.filter(Property.price_per_night >= min_price)

    if max_price:
        query = query.filter(Property.price_per_night <= max_price)

    # GUEST FILTER
    if guests:
        query = query.filter(Property.max_guests >= guests)

    properties = query.all()

    # AVAILABILITY FILTER
    available_properties = []

    for property_item in properties:

        overlapping_booking = None

        if check_in and check_out:
            overlapping_booking = db.query(Booking).filter(
                Booking.property_id == property_item.id,
                Booking.status != "canceled",
                Booking.check_in_date < check_out,
                Booking.check_out_date > check_in
            ).first()

        if not overlapping_booking:
            available_properties.append(property_item)

    # PAGINATION
    start = (page - 1) * limit
    end = start + limit
    paginated_properties = available_properties[start:end]

    # INCLUDE IMAGES & RATINGS
    result = []
    for p in paginated_properties:
        images = db.query(PropertyImage).filter(
            PropertyImage.property_id == p.id
        ).all()
        reviews = db.query(Review).filter(
            Review.property_id == p.id
        ).all()
        avg_rating = round(sum(r.rating for r in reviews) / len(reviews), 1) if reviews else 0

        result.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "location": p.location,
            "price_per_night": p.price_per_night,
            "max_guests": p.max_guests,
            "created_at": p.created_at,
            "images": [img.image_url for img in images],
            "average_rating": avg_rating,
            "total_reviews": len(reviews),
        })

    return {
        "total": len(available_properties),
        "page": page,
        "limit": limit,
        "properties": result
    }

# GET SINGLE PROPERTY
@router.get("/{property_id}")
def get_property(
    property_id: int,
    db: Session = Depends(get_db)
):

    property_item = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    images = db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).all()

    reviews = db.query(Review).filter(
        Review.property_id == property_id
    ).all()

    avg_rating = round(sum(r.rating for r in reviews) / len(reviews), 1) if reviews else 0

    return {
        "id": property_item.id,
        "title": property_item.title,
        "description": property_item.description,
        "location": property_item.location,
        "price_per_night": property_item.price_per_night,
        "max_guests": property_item.max_guests,
        "host_id": property_item.host_id,
        "created_at": property_item.created_at,
        "images": [img.image_url for img in images],
        "average_rating": avg_rating,
        "total_reviews": len(reviews),
    }

# UPDATE PROPERTY
@router.put("/{property_id}")
def update_property(
    property_id: int,
    property_data: PropertyCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    property_item = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property_item:
        raise HTTPException(status_code=404, detail="Property not found")

    if property_item.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    property_item.title = property_data.title
    property_item.description = property_data.description
    property_item.location = property_data.location
    property_item.price_per_night = property_data.price_per_night
    property_item.max_guests = property_data.max_guests

    db.commit()
    db.refresh(property_item)

    return {
        "message": "Property updated",
        "property": property_item
    }

# DELETE PROPERTY
@router.delete("/{property_id}")
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    property_item = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property_item:
        raise HTTPException(status_code=404, detail="Property not found")

    if property_item.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    import os
    images = db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).all()
    for image in images:
        if os.path.exists(image.image_url):
            os.remove(image.image_url)
        db.delete(image)

    # DELETE RELATED REVIEWS
    reviews = db.query(Review).filter(
        Review.property_id == property_id
    ).all()
    for review in reviews:
        db.delete(review)

    # DELETE RELATED BOOKINGS
    bookings = db.query(Booking).filter(
        Booking.property_id == property_id
    ).all()
    for booking in bookings:
        db.delete(booking)

    db.delete(property_item)
    db.commit()

    return {"message": "Property deleted"}
