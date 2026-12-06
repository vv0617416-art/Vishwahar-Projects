from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import require_role

from app.models.user import User
from app.models.property import Property
from app.models.lease import Lease
from app.models.rental_application import RentalApplication
from app.models.rent_payment import RentPayment
from app.models.maintenance_request import MaintenanceRequest
from app.models.maintenance_staff import MaintenanceStaff

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/test")
def dashboard_test():
    return {
        "message": "Dashboard router working"
    }


@router.get("/admin")
def admin_dashboard(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    total_users = db.query(User).count()

    total_properties = db.query(Property).count()

    total_leases = db.query(Lease).count()

    total_applications = db.query(RentalApplication).count()

    total_payments = db.query(RentPayment).count()

    total_maintenance_requests = db.query(
        MaintenanceRequest
    ).count()

    return {
        "total_users": total_users,
        "total_properties": total_properties,
        "total_leases": total_leases,
        "total_applications": total_applications,
        "total_payments": total_payments,
        "total_maintenance_requests": total_maintenance_requests
    }


@router.get("/manager")
def manager_dashboard(
    current_user: dict = Depends(require_role("property_manager")),
    db: Session = Depends(get_db)
):

    
    total_properties = db.query(Property).count()

    
    active_leases = (
        db.query(Lease)
        .filter(Lease.status == "active")
        .count()
    )

    pending_requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.status.in_(
                ["open", "assigned", "in_progress"]
            )
        )
        .count()
    )

   
    completed_requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.status == "completed"
        )
        .count()
    )

    closed_requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.status == "closed"
        )
        .count()
    )

    total_staff = db.query(MaintenanceStaff).count()

    return {
        "total_properties": total_properties,
        "active_leases": active_leases,
        "pending_requests": pending_requests,
        "completed_requests": completed_requests,
        "closed_requests": closed_requests,
        "total_staff": total_staff
    }


@router.get("/tenant")
def tenant_dashboard(
    current_user: dict = Depends(require_role("tenant")),
    db: Session = Depends(get_db)
):

   
    active_leases = (
        db.query(Lease)
        .filter(
            Lease.tenant_id == current_user["user_id"],
            Lease.status == "active"
        )
        .count()
    )

    total_payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(
            Lease.tenant_id == current_user["user_id"]
        )
        .count()
    )

   
    paid_payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(
            Lease.tenant_id == current_user["user_id"],
            RentPayment.payment_status == "paid"
        )
        .all()
    )

    total_paid_amount = sum(
        payment.amount for payment in paid_payments
    )

    total_requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.tenant_id == current_user["user_id"]
        )
        .count()
    )

    
    open_requests = (
        db.query(MaintenanceRequest)
        .filter(
            MaintenanceRequest.tenant_id == current_user["user_id"],
            MaintenanceRequest.status.in_(
                ["open", "assigned", "in_progress"]
            )
        )
        .count()
    )

    return {
        "active_leases": active_leases,
        "total_payments": total_payments,
        "total_paid_amount": total_paid_amount,
        "total_maintenance_requests": total_requests,
        "open_maintenance_requests": open_requests
    }


@router.get("/owner")
def owner_dashboard(
    current_user: dict = Depends(require_role("owner")),
    db: Session = Depends(get_db)
):

    owner_properties = (
        db.query(Property)
        .filter(Property.owner_id == current_user["user_id"])
        .all()
    )

    property_ids = [p.id for p in owner_properties]

    total_properties = len(owner_properties)

    total_leases = (
        db.query(Lease)
        .filter(Lease.property_id.in_(property_ids))
        .count()
    )

    total_applications = (
        db.query(RentalApplication)
        .filter(RentalApplication.property_id.in_(property_ids))
        .count()
    )

    total_payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(Lease.property_id.in_(property_ids))
        .count()
    )

    paid_payments = (
        db.query(RentPayment)
        .join(Lease)
        .filter(
            Lease.property_id.in_(property_ids),
            RentPayment.payment_status == "paid"
        )
        .all()
    )

    total_revenue = sum(payment.amount for payment in paid_payments)

    maintenance_requests = (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.property_id.in_(property_ids))
        .count()
    )

    return {
        "total_properties": total_properties,
        "total_leases": total_leases,
        "total_applications": total_applications,
        "total_payments": total_payments,
        "total_maintenance_requests": maintenance_requests,
        "total_revenue": total_revenue
    }


@router.get("/revenue")
def revenue_dashboard(
    current_user: dict = Depends(require_role("admin")),
    db: Session = Depends(get_db)
):

    
    paid_payments = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "paid")
        .all()
    )

    total_revenue = sum(
        payment.amount for payment in paid_payments
    )

    total_paid_payments = len(paid_payments)

   
    pending_payments = (
        db.query(RentPayment)
        .filter(RentPayment.payment_status == "pending")
        .count()
    )

    security_deposit = sum(
        payment.amount
        for payment in paid_payments
        if payment.payment_type == "security_deposit"
    )


    rent_revenue = sum(
        payment.amount
        for payment in paid_payments
        if payment.payment_type == "rent"
    )

    return {
        "total_revenue": total_revenue,
        "total_paid_payments": total_paid_payments,
        "total_pending_payments": pending_payments,
        "security_deposit_revenue": security_deposit,
        "rent_revenue": rent_revenue
    }


@router.get("/maintenance")
def maintenance_dashboard(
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


@router.get("/leases")
def lease_dashboard(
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

    terminated_leases = (
        db.query(Lease)
        .filter(Lease.status == "terminated")
        .count()
    )

    renewed_leases = (
        db.query(Lease)
        .filter(Lease.status == "renewed")
        .count()
    )

    return {
        "total_leases": total_leases,
        "active_leases": active_leases,
        "expired_leases": expired_leases,
        "terminated_leases": terminated_leases,
        "renewed_leases": renewed_leases
    }