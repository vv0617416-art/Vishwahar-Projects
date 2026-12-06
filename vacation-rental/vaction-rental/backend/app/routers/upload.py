import os
import shutil
import uuid

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.core.dependencies import (
    get_current_user
)

from app.models.property import Property

from app.models.property_image import (
    PropertyImage
)

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

UPLOAD_FOLDER = "uploads"

# CREATE UPLOADS FOLDER
os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True
)

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
}

# UPLOAD PROPERTY IMAGE
@router.post("/property-image/{property_id}")
def upload_property_image(
    property_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    # VALIDATE CONTENT TYPE
    if image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {image.content_type}. Only JPEG, PNG, WEBP, GIF allowed."
        )

    property_item = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    # ONLY PROPERTY OWNER
    if property_item.host_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # GET FILE EXTENSION FROM ORIGINAL FILENAME
    original_filename = image.filename or "image"
    ext = os.path.splitext(original_filename)[1].lower()
    if not ext or ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        # Fall back to content type extension
        ct_ext_map = {
            "image/jpeg": ".jpg",
            "image/jpg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
            "image/gif": ".gif",
        }
        ext = ct_ext_map.get(image.content_type, ".jpg")

    # GENERATE UNIQUE FILENAME to avoid overwrites
    unique_filename = f"{uuid.uuid4().hex}{ext}"

    # CREATE FILE PATH
    file_path = os.path.join(
        UPLOAD_FOLDER,
        unique_filename
    )

    # SAVE IMAGE
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            image.file,
            buffer
        )

    # SAVE IMAGE DATA
    property_image = PropertyImage(
        property_id=property_id,
        image_url=file_path
    )

    db.add(property_image)

    db.commit()

    db.refresh(property_image)

    return {
        "message": "Image uploaded",
        "image_url": file_path
    }

# GET PROPERTY IMAGES
@router.get("/property-images/{property_id}")
def get_property_images(
    property_id: int,
    db: Session = Depends(get_db)
):

    images = db.query(
        PropertyImage
    ).filter(
        PropertyImage.property_id == property_id
    ).all()

    return images

# DELETE PROPERTY IMAGE
@router.delete("/property-image/{image_id}")
def delete_property_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    image = db.query(
        PropertyImage
    ).filter(
        PropertyImage.id == image_id
    ).first()

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Image not found"
        )

    property_item = db.query(
        Property
    ).filter(
        Property.id == image.property_id
    ).first()

    # ONLY OWNER
    if property_item.host_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    # DELETE FILE FROM FOLDER
    if os.path.exists(image.image_url):
        os.remove(image.image_url)

    # DELETE FROM DATABASE
    db.delete(image)

    db.commit()

    return {
        "message": "Image deleted successfully"
    }
