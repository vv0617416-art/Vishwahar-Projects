from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db

from app.models.user import User
from app.models.service_center import ServiceCenter
from app.models.vehicle import Vehicle
from app.models.service_appointment import ServiceAppointment
from app.models.work_order import WorkOrder
from app.models.spare_part import SparePart
from app.models.invoice import Invoice
from app.models.payment import Payment

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db)
):

   

    total_users = db.query(User).count()

    total_service_centers = db.query(ServiceCenter).count()

    total_vehicles = db.query(Vehicle).count()

    total_appointments = db.query(ServiceAppointment).count()

    total_work_orders = db.query(WorkOrder).count()

    total_spare_parts = db.query(SparePart).count()

    total_invoices = db.query(Invoice).count()

    total_payments = db.query(Payment).count()



    total_revenue = (
        db.query(func.sum(Payment.amount))
        .filter(Payment.status == "Paid")
        .scalar()
    ) or 0

    

    pending_appointments = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Pending")
        .count()
    )

    completed_appointments = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Completed")
        .count()
    )

    cancelled_appointments = (
        db.query(ServiceAppointment)
        .filter(ServiceAppointment.status == "Cancelled")
        .count()
    )

 

    pending_work_orders = (
        db.query(WorkOrder)
        .filter(WorkOrder.status == "Assigned")
        .count()
    )

    completed_work_orders = (
        db.query(WorkOrder)
        .filter(WorkOrder.status == "Completed")
        .count()
    )

    

    pending_payments = (
        db.query(Payment)
        .filter(Payment.status == "Pending")
        .count()
    )

    paid_payments = (
        db.query(Payment)
        .filter(Payment.status == "Paid")
        .count()
    )

    failed_payments = (
        db.query(Payment)
        .filter(Payment.status == "Failed")
        .count()
    )

    

    return {

        
        "total_users": total_users,
        "total_service_centers": total_service_centers,
        "total_vehicles": total_vehicles,
        "total_appointments": total_appointments,
        "total_work_orders": total_work_orders,
        "total_spare_parts": total_spare_parts,
        "total_invoices": total_invoices,
        "total_payments": total_payments,

        
        "total_revenue": total_revenue,

        
        "pending_appointments": pending_appointments,
        "completed_appointments": completed_appointments,
        "cancelled_appointments": cancelled_appointments,

        
        "pending_work_orders": pending_work_orders,
        "completed_work_orders": completed_work_orders,

        
        "pending_payments": pending_payments,
        "paid_payments": paid_payments,
        "failed_payments": failed_payments,
    }