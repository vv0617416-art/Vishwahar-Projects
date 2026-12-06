from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_users: int
    total_hospitals: int
    total_departments: int
    total_doctors: int
    total_patients: int
    total_appointments: int
    total_medical_records: int
    total_prescriptions: int
    total_lab_tests: int
    total_medicines: int
    total_invoices: int
    total_payments: int
    total_subscriptions: int
    total_revenue: float