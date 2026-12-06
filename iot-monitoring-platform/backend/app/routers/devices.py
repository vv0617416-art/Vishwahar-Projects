
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session
import cloudinary
import cloudinary.uploader

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.device import Device
from app.models.site import Site
from app.schemas.device import DeviceCreate, DeviceUpdate, DeviceResponse


router = APIRouter(
    prefix="/devices",
    tags=["Devices"],
)


# Configure Cloudinary
if (
    settings.CLOUDINARY_CLOUD_NAME
    and settings.CLOUDINARY_API_KEY
    and settings.CLOUDINARY_API_SECRET
):
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


ALLOWED_DOCUMENT_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
}
MAX_DOCUMENT_SIZE = 10 * 1024 * 1024  # 10 MB


def get_device_or_404(db: Session, device_id: int) -> Device:
    device = db.query(Device).filter(Device.id == device_id).first()

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found",
        )

    return device


def ensure_cloudinary_configured():
    if not (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cloudinary is not configured",
        )


@router.post(
    "/",
    response_model=DeviceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_device(
    device_data: DeviceCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    existing_device = (
        db.query(Device)
        .filter(Device.device_code == device_data.device_code)
        .first()
    )

    if existing_device:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Device code already exists",
        )

    site = (
        db.query(Site)
        .filter(Site.id == device_data.site_id)
        .first()
    )

    if site is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Site not found",
        )

    device = Device(**device_data.model_dump())
    db.add(device)
    db.commit()
    db.refresh(device)

    return device


@router.get("/", response_model=list[DeviceResponse])
def list_devices(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    site_id: int | None = Query(default=None, gt=0),
    device_status: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(Device)

    if site_id is not None:
        query = query.filter(Device.site_id == site_id)

    if device_status is not None:
        allowed_statuses = {"ONLINE", "OFFLINE", "WARNING", "ERROR"}

        if device_status not in allowed_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid device status",
            )

        query = query.filter(Device.status == device_status)

    return (
        query.order_by(Device.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{device_id}", response_model=DeviceResponse)
def get_device(
    device_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_device_or_404(db, device_id)


@router.patch("/{device_id}", response_model=DeviceResponse)
def update_device(
    device_id: int,
    device_data: DeviceUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    device = get_device_or_404(db, device_id)

    updates = device_data.model_dump(exclude_unset=True)

    if "site_id" in updates and updates["site_id"] is not None:
        site = db.query(Site).filter(
            Site.id == updates["site_id"]
        ).first()

        if site is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Site not found",
            )

    for field, value in updates.items():
        setattr(device, field, value)

    db.commit()
    db.refresh(device)

    return device


@router.delete("/{device_id}")
def deactivate_device(
    device_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    device = get_device_or_404(db, device_id)
    device.is_active = False

    db.commit()

    return {"message": "Device deactivated successfully"}


@router.post(
    "/{device_id}/documents",
    status_code=status.HTTP_200_OK,
)
def upload_device_document(
    device_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    ensure_cloudinary_configured()
    device = get_device_or_404(db, device_id)

    if file.content_type not in ALLOWED_DOCUMENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF, JPEG, PNG, and WebP files are allowed",
        )

    content = file.file.read(MAX_DOCUMENT_SIZE + 1)

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )

    if len(content) > MAX_DOCUMENT_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size must not exceed 10 MB",
        )

    try:
        upload_result = cloudinary.uploader.upload(
            content,
            resource_type="auto",
            folder="iot-device-documents",
            public_id=f"device_{device.id}_{file.filename.rsplit('.', 1)[0]}",
            overwrite=True,
            unique_filename=True,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloudinary upload failed",
        ) from exc
    finally:
        file.file.close()

    old_public_id = device.document_public_id

    device.document_url = upload_result["secure_url"]
    device.document_public_id = upload_result["public_id"]

    try:
        db.commit()
        db.refresh(device)
    except Exception:
        db.rollback()
        try:
            cloudinary.uploader.destroy(
                upload_result["public_id"],
                resource_type=upload_result.get("resource_type", "raw"),
            )
        except Exception:
            pass
        raise

    # Remove the previous Cloudinary file only after the DB commit.
    if old_public_id and old_public_id != device.document_public_id:
        try:
            cloudinary.uploader.destroy(
                old_public_id,
                resource_type="raw",
            )
        except Exception:
            pass

    return {
        "message": "Device document uploaded successfully",
        "device_id": device.id,
        "document_url": device.document_url,
        "document_public_id": device.document_public_id,
    }


@router.delete(
    "/{device_id}/documents",
    status_code=status.HTTP_200_OK,
)
def delete_device_document(
    device_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    ensure_cloudinary_configured()
    device = get_device_or_404(db, device_id)

    if not device.document_public_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This device has no uploaded document",
        )

    public_id = device.document_public_id

    try:
        result = cloudinary.uploader.destroy(
            public_id,
            resource_type="raw",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloudinary document deletion failed",
        ) from exc

    if result.get("result") not in {"ok", "not found"}:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloudinary could not delete the document",
        )

    device.document_url = None
    device.document_public_id = None

    db.commit()
    db.refresh(device)

    return {"message": "Device document deleted successfully"}
