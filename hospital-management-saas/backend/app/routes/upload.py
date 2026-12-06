from fastapi import APIRouter
from fastapi import UploadFile
from fastapi import File
from fastapi import HTTPException

import cloudinary.uploader

import app.utils.cloudinary_config

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)


@router.post("/")
def upload_file(
    file: UploadFile = File(...)
):

    try:

        result = cloudinary.uploader.upload(
            file.file
        )

        return {
            "url": result["secure_url"]
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )