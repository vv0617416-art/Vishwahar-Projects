import cloudinary
import cloudinary.uploader

from app.core.config import *

cloudinary.config(
    cloud_name=CLOUDINARY_CLOUD_NAME,
    api_key=CLOUDINARY_API_KEY,
    api_secret=CLOUDINARY_API_SECRET
)


def upload_image(file):
    result = cloudinary.uploader.upload(file.file)

    return result["secure_url"]