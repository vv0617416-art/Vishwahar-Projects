from fastapi import APIRouter, UploadFile, File, Depends, HTTPException

import cloudinary
import cloudinary.uploader

from app.core.config import *

from app.core.deps import get_current_user
from app.core.roles import require_role

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

cloudinary.config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET
)


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        [
            "franchise_owner",
            "branch_manager"
        ]
    )

    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed"
        )

    result = cloudinary.uploader.upload(
        file.file
    )

    return {
        "message": "Image uploaded successfully",
        "image_url": result["secure_url"]
    }