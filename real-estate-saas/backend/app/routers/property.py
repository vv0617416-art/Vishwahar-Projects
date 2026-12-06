from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.property import Property
from app.schemas.property import PropertyCreate, PropertyResponse
from app.core.security import require_role
from typing import List
from fastapi import UploadFile, File
import cloudinary.uploader
from typing import List
from app.models.property_image import PropertyImage
import cloudinary.uploader
from app.schemas.property_image import ImageUploadResponse
from app.schemas.property import (
    PropertyCreate,
    PropertyResponse,
)
from app.schemas.property import (
    PropertyCreate,
    PropertyUpdate,
    PropertyResponse
)
from app.schemas.property_image import (
    PropertyImageResponse,
    ImageUploadResponse,
)
router = APIRouter(
    prefix="/properties",
    tags=["Properties"]
)


@router.post(
    "/",
    response_model=PropertyResponse,
    status_code=status.HTTP_201_CREATED
)
def create_property(
    property_data: PropertyCreate,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    new_property = Property(
        owner_id=current_user["user_id"],
        title=property_data.title,
        description=property_data.description,
        address=property_data.address,
        city=property_data.city,
        monthly_rent=property_data.monthly_rent,
        security_deposit=property_data.security_deposit,
        bedrooms=property_data.bedrooms,
        bathrooms=property_data.bathrooms,
        status="available"
    )

    db.add(new_property)
    db.commit()
    db.refresh(new_property)

    return new_property
@router.get(
    "/",
    response_model=List[PropertyResponse]
)
def get_all_properties(
    db: Session = Depends(get_db)
):
    properties = db.query(Property).all()

    return properties

@router.get(
    "/{property_id}",
    response_model=PropertyResponse
)
def get_property(
    property_id: int,
    db: Session = Depends(get_db)
):

    property = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    return property
@router.put(
    "/{property_id}",
    response_model=PropertyResponse
)
def update_property(
    property_id: int,
    property_data: PropertyUpdate,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    property = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    # Owner check
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can update only your own property."
        )

    property.title = property_data.title
    property.description = property_data.description
    property.address = property_data.address
    property.city = property_data.city
    property.monthly_rent = property_data.monthly_rent
    property.security_deposit = property_data.security_deposit
    property.bedrooms = property_data.bedrooms
    property.bathrooms = property_data.bathrooms
    property.status = property_data.status

    db.commit()
    db.refresh(property)

    return property
@router.delete(
    "/{property_id}",
    status_code=status.HTTP_200_OK
)
def delete_property(
    property_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    property = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    # Owner Authorization
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can delete only your own property."
        )

    db.delete(property)
    db.commit()

    return {
        "message": "Property deleted successfully."
    }
@router.post(
    "/{property_id}/upload-image",
    response_model=ImageUploadResponse
)
def upload_property_image(
    property_id: int,
    image: UploadFile = File(...),
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    # Check property exists
    property = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    # Owner Authorization
    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can upload images only for your own property."
        )

    # Upload image to Cloudinary
    upload_result = cloudinary.uploader.upload(
        image.file,
        folder="real_estate_properties"
    )

    image_url = upload_result["secure_url"]

    # Save image in database
    property_image = PropertyImage(
        property_id=property.id,
        image_url=image_url
    )

    db.add(property_image)
    db.commit()
    db.refresh(property_image)

    return {
        "message": "Image uploaded successfully.",
        "image_url": image_url
    }
@router.get(
    "/{property_id}/images",
    response_model=List[PropertyImageResponse]
)
def get_property_images(
    property_id: int,
    db: Session = Depends(get_db)
):

    # Check property exists
    property = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    images = db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).all()

    return images
@router.delete("/images/{image_id}")
def delete_property_image(
    image_id: int,
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    image = db.query(PropertyImage).filter(
        PropertyImage.id == image_id
    ).first()

    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image not found"
        )

    property = db.query(Property).filter(
        Property.id == image.property_id
    ).first()

    if property.owner_id != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can delete only your own property images."
        )

    try:
        public_id = image.image_url.split("/")[-1].split(".")[0]
        cloudinary.uploader.destroy(
            f"real_estate_properties/{public_id}"
        )
    except Exception:
        pass

    db.delete(image)
    db.commit()

    return {
        "message": "Property image deleted successfully."
    }