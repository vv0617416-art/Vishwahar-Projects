import cloudinary.uploader

from app.core.cloudinary import cloudinary


def upload_image(file):

    result = cloudinary.uploader.upload(file)

    return result["secure_url"]