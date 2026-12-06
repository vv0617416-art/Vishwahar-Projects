from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.lease import Lease
from app.models.property import Property
from app.schemas.lease import LeaseCreate, LeaseOut
from app.core.deps import get_current_user, require_admin
from app.models.user import User

router = APIRouter(prefix="/leases", tags=["Leases"])


# 📌 CREATE LEASE (Tenant)
@router.post("/", response_model=LeaseOut)
def create_lease(
    lease: LeaseCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    property = db.query(Property).filter(Property.id == lease.property_id).first()

    if not property:
        raise HTTPException(status_code=404, detail="Property not found")

    # ❌ Prevent multiple active leases
    existing = db.query(Lease).filter(
        Lease.property_id == lease.property_id,
        Lease.status == "active"
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Property already leased")

    new_lease = Lease(
        property_id=lease.property_id,
        tenant_id=user.id,
        start_date=lease.start_date,
        end_date=lease.end_date,
        monthly_rent=lease.monthly_rent
    )

    db.add(new_lease)
    db.commit()
    db.refresh(new_lease)

    return new_lease


# 📋 MY LEASES
@router.get("/me", response_model=list[LeaseOut])
def my_leases(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(Lease).filter(Lease.tenant_id == user.id).all()


# 🔥 ADMIN — VIEW ALL LEASES
@router.get("/", response_model=list[LeaseOut])
def get_all_leases(
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)
):
    return db.query(Lease).all()


# 🔥 ADMIN — END LEASE
@router.put("/{lease_id}/end", response_model=LeaseOut)
def end_lease(
    lease_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_admin)
):
    lease = db.query(Lease).filter(Lease.id == lease_id).first()

    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    lease.status = "ended"

    db.commit()
    db.refresh(lease)

    return lease