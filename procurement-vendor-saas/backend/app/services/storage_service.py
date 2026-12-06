import cloudinary
import cloudinary.uploader

from app.core.config import settings


def upload_document(file, folder: str) -> str:
    """Upload a document to Cloudinary and return its secure URL."""

    if not all([
        settings.CLOUDINARY_CLOUD_NAME,
        settings.CLOUDINARY_API_KEY,
        settings.CLOUDINARY_API_SECRET,
    ]):
        raise RuntimeError("Cloudinary credentials are not configured")

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

    result = cloudinary.uploader.upload(
        file,
        folder=folder,
        resource_type="raw",
        use_filename=False,
        unique_filename=True,
    )

    return result["secure_url"]