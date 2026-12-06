from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.vendor import Vendor
from app.models.user import User
from app.core.deps import get_current_user, require_role
from app.schemas.vendor import VendorCreate, VendorUpdate, VendorResponse


router = APIRouter(
    prefix="/vendors",
    tags=["Vendors"]
)


# Create Vendor
@router.post(
    "/",
    response_model=VendorResponse,
    status_code=201,
    dependencies=[Depends(require_role("agency_admin"))]
)
def create_vendor(
    vendor_data: VendorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vendor = Vendor(
        organization_id=current_user.organization_id,
        company_name=vendor_data.company_name,
        contact_name=vendor_data.contact_name,
        email=vendor_data.email,
        phone=vendor_data.phone,
        vendor_type=vendor_data.vendor_type
    )

    db.add(vendor)
    db.commit()
    db.refresh(vendor)

    return vendor


# Get All Vendors
@router.get(
    "/",
    response_model=list[VendorResponse]
)
def get_vendors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "super_admin":
        vendors = db.query(Vendor).all()

    elif current_user.role in ["agency_admin", "travel_agent"]:
        vendors = (
            db.query(Vendor)
            .filter(
                Vendor.organization_id == current_user.organization_id
            )
            .all()
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    return vendors


# Get Vendor By ID
@router.get(
    "/{vendor_id}",
    response_model=VendorResponse
)
def get_vendor(
    vendor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vendor = (
        db.query(Vendor)
        .filter(Vendor.id == vendor_id)
        .first()
    )

    if not vendor:
        raise HTTPException(
            status_code=404,
            detail="Vendor not found"
        )

    if current_user.role != "super_admin":
        if vendor.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=403,
                detail="Not authorized"
            )

    return vendor


# Update Vendor
@router.put(
    "/{vendor_id}",
    response_model=VendorResponse,
    dependencies=[Depends(require_role("agency_admin"))]
)
def update_vendor(
    vendor_id: int,
    vendor_data: VendorUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    vendor = (
        db.query(Vendor)
        .filter(
            Vendor.id == vendor_id,
            Vendor.organization_id == current_user.organization_id
        )
        .first()
    )

    if not vendor:
        raise HTTPException(
            status_code=404,
            detail="Vendor not found"
        )

    update_data = vendor_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(vendor, key, value)

    db.commit()
    db.refresh(vendor)

    return vendor


# Delete Vendor
@router.delete(
    "/{vendor_id}"
)
def delete_vendor(
    vendor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("agency_admin")
    )
):
    vendor = (
        db.query(Vendor)
        .filter(
            Vendor.id == vendor_id,
            Vendor.organization_id == current_user.organization_id
        )
        .first()
    )

    if not vendor:
        raise HTTPException(
            status_code=404,
            detail="Vendor not found"
        )

    db.delete(vendor)
    db.commit()

    return {
        "message": "Vendor deleted successfully"
    }