import cloudinary
import cloudinary.uploader

from fastapi import HTTPException, UploadFile

from app.core.config import settings


cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)


ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
}

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


async def upload_incident_attachment(file: UploadFile) -> dict:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP and PDF files are allowed",
        )

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="File is empty")

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB",
        )

    try:
        result = cloudinary.uploader.upload(
            content,
            resource_type="auto",
            folder="incident-management",
            public_id=None,
        )

        return {
            "file_url": result["secure_url"],
            "file_name": file.filename or "attachment",
            "content_type": file.content_type,
            "file_size": len(content),
        }

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="File upload failed",
        ) from exc