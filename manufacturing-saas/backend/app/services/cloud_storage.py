
import cloudinary
import cloudinary.uploader

from io import BytesIO

from fastapi import HTTPException, UploadFile

from app.core.config import settings



cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)



def validate_cloudinary_config():
    if not settings.CLOUDINARY_CLOUD_NAME:
        raise HTTPException(
            status_code=500,
            detail="Cloudinary cloud name is not configured",
        )

    if (
        not settings.CLOUDINARY_API_KEY
        or not settings.CLOUDINARY_API_SECRET
    ):
        raise HTTPException(
            status_code=500,
            detail="Cloudinary credentials are not configured",
        )



async def upload_file(
    file: UploadFile,
    folder: str = "manufacturing_saas",
) -> dict:
    """
    Upload an image to Cloudinary.
    Supports JPG, PNG, and WEBP.
    Returns URL and public ID.
    """

    validate_cloudinary_config()

    if not file or not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file provided",
        )

    allowed_content_types = {
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    if file.content_type not in allowed_content_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and WEBP images are allowed",
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty",
            )

        result = cloudinary.uploader.upload(
            contents,
            folder=folder,
            resource_type="image",
        )

        return {
            "url": result.get("secure_url"),
            "public_id": result.get("public_id"),
            "format": result.get("format"),
            "bytes": result.get("bytes"),
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Cloudinary image upload failed: {str(exc)}",
        ) from exc

    finally:
        await file.close()



def upload_pdf(
    pdf_buffer: BytesIO,
    filename: str,
    folder: str = "manufacturing_saas/inspection_reports",
) -> dict:
    """
    Upload a generated PDF to Cloudinary.
    Returns URL and public ID.
    """

    validate_cloudinary_config()

    if not filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="A valid PDF filename is required",
        )

    if not pdf_buffer:
        raise HTTPException(
            status_code=400,
            detail="PDF buffer is missing",
        )

    try:
        pdf_buffer.seek(0)

        result = cloudinary.uploader.upload(
            pdf_buffer,
            folder=folder,
            public_id=filename[:-4],
            resource_type="raw",
        )

        return {
            "url": result.get("secure_url"),
            "public_id": result.get("public_id"),
            "format": result.get("format"),
            "bytes": result.get("bytes"),
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Cloudinary PDF upload failed: {str(exc)}",
        ) from exc



async def upload_document(
    file: UploadFile,
    folder: str = "manufacturing_saas/documents",
) -> dict:
    """
    Upload a PDF or image document to Cloudinary.
    Supports PDF, JPG, PNG, and WEBP.
    Returns URL and public ID.
    """

    validate_cloudinary_config()

    if not file or not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file provided",
        )

    allowed_content_types = {
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    if file.content_type not in allowed_content_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG, PNG, and WEBP files are allowed",
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty",
            )

        resource_type = (
            "raw"
            if file.content_type == "application/pdf"
            else "image"
        )

        result = cloudinary.uploader.upload(
            contents,
            folder=folder,
            resource_type=resource_type,
        )

        return {
            "url": result.get("secure_url"),
            "public_id": result.get("public_id"),
            "format": result.get("format"),
            "bytes": result.get("bytes"),
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Cloudinary document upload failed: {str(exc)}",
        ) from exc

    finally:
        await file.close()