from sqlalchemy import func
from sqlalchemy.orm import Session

from fastapi import APIRouter, Depends

from app.db.database import get_db

from app.core.deps import get_current_user

from app.models.user import User
from app.models.hospital import Hospital
from app.models.department import Department
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.models.appointment import Appointment
from app.models.medical_record import MedicalRecord
from app.models.prescription import Prescription
from app.models.lab_test import LabTest
from app.models.pharmacy import Pharmacy
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.models.subscription import Subscription

from app.schemas.dashboard import DashboardResponse

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get(
    "/",
    response_model=DashboardResponse
)
def dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role == "Super Admin":

        total_users = db.query(User).count()

        total_hospitals = db.query(Hospital).count()

        total_departments = db.query(Department).count()

        total_doctors = db.query(Doctor).count()

        total_patients = db.query(Patient).count()

        total_appointments = db.query(Appointment).count()

        total_medical_records = db.query(
            MedicalRecord
        ).count()

        total_prescriptions = db.query(
            Prescription
        ).count()

        total_lab_tests = db.query(
            LabTest
        ).count()

        total_medicines = db.query(
            Pharmacy
        ).count()

        total_invoices = db.query(
            Invoice
        ).count()

        total_payments = db.query(
            Payment
        ).count()

        total_subscriptions = db.query(
            Subscription
        ).count()

        total_revenue = (
            db.query(
                func.coalesce(
                    func.sum(Payment.amount),
                    0
                )
            ).scalar()
        )

    else:

        hospital_id = current_user.hospital_id

        total_users = db.query(User).filter(
            User.hospital_id == hospital_id
        ).count()

        total_hospitals = 1

        total_departments = db.query(
            Department
        ).filter(
            Department.hospital_id == hospital_id
        ).count()

        total_doctors = db.query(
            Doctor
        ).filter(
            Doctor.hospital_id == hospital_id
        ).count()

        total_patients = db.query(
            Patient
        ).filter(
            Patient.hospital_id == hospital_id
        ).count()

        total_appointments = db.query(
            Appointment
        ).filter(
            Appointment.hospital_id == hospital_id
        ).count()

        total_medical_records = db.query(
            MedicalRecord
        ).filter(
            MedicalRecord.hospital_id == hospital_id
        ).count()

        total_prescriptions = db.query(
            Prescription
        ).filter(
            Prescription.hospital_id == hospital_id
        ).count()

        total_lab_tests = db.query(
            LabTest
        ).filter(
            LabTest.hospital_id == hospital_id
        ).count()

        total_medicines = db.query(
            Pharmacy
        ).filter(
            Pharmacy.hospital_id == hospital_id
        ).count()

        total_invoices = db.query(
            Invoice
        ).filter(
            Invoice.hospital_id == hospital_id
        ).count()

        total_payments = db.query(
            Payment
        ).filter(
            Payment.hospital_id == hospital_id
        ).count()

        total_subscriptions = db.query(
            Subscription
        ).filter(
            Subscription.hospital_id == hospital_id
        ).count()

        total_revenue = (
            db.query(
                func.coalesce(
                    func.sum(Payment.amount),
                    0
                )
            ).filter(
                Payment.hospital_id == hospital_id
            ).scalar()
        )

    return {
        "total_users": total_users,
        "total_hospitals": total_hospitals,
        "total_departments": total_departments,
        "total_doctors": total_doctors,
        "total_patients": total_patients,
        "total_appointments": total_appointments,
        "total_medical_records": total_medical_records,
        "total_prescriptions": total_prescriptions,
        "total_lab_tests": total_lab_tests,
        "total_medicines": total_medicines,
        "total_invoices": total_invoices,
        "total_payments": total_payments,
        "total_subscriptions": total_subscriptions,
        "total_revenue": total_revenue
    }