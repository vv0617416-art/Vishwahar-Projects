
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.db.database import get_db
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.vendor import (
    VendorResponse,
    VendorVerificationRequest,
)

router = APIRouter(
    prefix="/vendors",
    tags=["Vendor Management"],
)


def create_vendor_profile(user: User, db: Session) -> Vendor:
    """Create a missing vendor profile for an existing vendor user."""
    vendor = (
        db.query(Vendor)
        .filter(Vendor.user_id == user.id)
        .first()
    )

    if vendor:
        return vendor

    vendor = Vendor(
        user_id=user.id,
        company_name=f"{user.full_name}'s Company",
        contact_name=user.full_name,
        verification_status="pending",
    )

    db.add(vendor)
    db.flush()
    return vendor


def vendor_response(user: User, vendor: Vendor) -> dict:
    return {
        "id": vendor.id,
        "user_id": user.id,
        "company_name": vendor.company_name,
        "contact_name": vendor.contact_name,
        "email": user.email,
        "phone": vendor.phone,
        "tax_id": vendor.tax_id,
        "verification_status": vendor.verification_status,
        "created_at": vendor.created_at or datetime.now(),
    }


@router.get("/", response_model=list[VendorResponse])
def get_vendors(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    users = (
        db.query(User)
        .filter(User.role == "vendor")
        .order_by(User.id.desc())
        .all()
    )

    try:
        results = []

        for user in users:
            vendor = create_vendor_profile(user, db)
            results.append(vendor_response(user, vendor))

        db.commit()
        return results

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load vendor accounts",
        )


@router.post(
    "/{vendor_id}/verify",
    response_model=VendorResponse,
)
def verify_vendor(
    vendor_id: int,
    data: VendorVerificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    vendor = (
        db.query(Vendor)
        .filter(Vendor.id == vendor_id)
        .first()
    )

    if vendor is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor not found",
        )

    user = db.get(User, vendor.user_id)

    if user is None or user.role != "vendor":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor user not found",
        )

    vendor.verification_status = data.verification_status

    try:
        db.commit()
        db.refresh(vendor)
        return vendor_response(user, vendor)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update vendor verification",
        )
