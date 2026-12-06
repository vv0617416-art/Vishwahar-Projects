from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import require_role
from app.models.rent_payment import RentPayment
from app.models.lease import Lease
from app.models.maintenance_request import MaintenanceRequest
from app.models.property import Property
from app.models.user import User
from app.models.rental_application import RentalApplication

router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)
@router.get("/test")
def report_test(
    current_user: dict = Depends(require_role("admin"))
):
    return {
        "message": "Reports Module Working"
    }
@router.get("/payments")
def payment_report(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    total_payments = db.query(RentPayment).count()

    paid_payments = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "paid")
        .count()
    )

    pending_payments = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "pending")
        .count()
    )

    refunded_payments = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "refunded")
        .count()
    )

    paid_records = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "paid")
        .all()
    )

    total_revenue = sum(
        payment.amount for payment in paid_records
    )

    return {
        "total_payments": total_payments,
        "paid_payments": paid_payments,
        "pending_payments": pending_payments,
        "refunded_payments": refunded_payments,
        "total_revenue": total_revenue
    }
@router.get("/leases")
def lease_report(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    total_leases = db.query(Lease).count()

    active_leases = (
        db.query(Lease)
        .filter(Lease.status == "active")
        .count()
    )

    expired_leases = (
        db.query(Lease)
        .filter(Lease.status == "expired")
        .count()
    )

    renewed_leases = (
        db.query(Lease)
        .filter(Lease.status == "renewed")
        .count()
    )

    terminated_leases = (
        db.query(Lease)
        .filter(Lease.status == "terminated")
        .count()
    )

    return {
        "total_leases": total_leases,
        "active_leases": active_leases,
        "expired_leases": expired_leases,
        "renewed_leases": renewed_leases,
        "terminated_leases": terminated_leases
    }
@router.get("/maintenance")
def maintenance_report(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    total_requests = db.query(MaintenanceRequest).count()

    open_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.status == "open")
        .count()
    )

    assigned_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.status == "assigned")
        .count()
    )

    in_progress_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.status == "in_progress")
        .count()
    )

    completed_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.status == "completed")
        .count()
    )

    closed_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.status == "closed")
        .count()
    )

    return {
        "total_requests": total_requests,
        "open_requests": open_requests,
        "assigned_requests": assigned_requests,
        "in_progress_requests": in_progress_requests,
        "completed_requests": completed_requests,
        "closed_requests": closed_requests
    }
@router.get("/properties")
def property_report(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    
    total_properties = db.query(Property).count()

    
    available_properties = (
        db.query(Property)
        .filter(Property.status == "available")
        .count()
    )

    
    occupied_properties = (
        db.query(Property)
        .filter(Property.status == "occupied")
        .count()
    )

    
    maintenance_properties = (
        db.query(Property)
        .filter(Property.status == "maintenance")
        .count()
    )

    return {
        "total_properties": total_properties,
        "available_properties": available_properties,
        "occupied_properties": occupied_properties,
        "maintenance_properties": maintenance_properties
    }
@router.get("/tenants")
def tenant_report(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    total_tenants = (
        db.query(User)
        .filter(User.role == "tenant")
        .count()
    )

    active_leases = (
        db.query(Lease)
        .filter(Lease.status == "active")
        .count()
    )

    pending_applications = (
        db.query(RentalApplication)
        .filter(RentalApplication.status == "pending")
        .count()
    )

    approved_applications = (
        db.query(RentalApplication)
        .filter(RentalApplication.status == "approved")
        .count()
    )

    rejected_applications = (
        db.query(RentalApplication)
        .filter(RentalApplication.status == "rejected")
        .count()
    )

    return {
        "total_tenants": total_tenants,
        "active_leases": active_leases,
        "pending_applications": pending_applications,
        "approved_applications": approved_applications,
        "rejected_applications": rejected_applications
    }