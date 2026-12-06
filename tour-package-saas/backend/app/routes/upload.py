from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.upload_service import upload_image
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter()
@router.post("/package-image")
def upload_package_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    image_url = upload_image(file)

    return {
        "image_url": image_url
    }
@router.post("/traveler-document")
def upload_traveler_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    document_url = upload_image(file)

    return {
        "document_url": document_url
    }