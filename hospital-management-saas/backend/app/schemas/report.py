from pydantic import BaseModel


# ==========================
# Revenue Report
# ==========================

class RevenueReportResponse(BaseModel):
    total_revenue: float
    total_paid: float
    total_pending: float
    total_failed: float


# ==========================
# Appointment Report
# ==========================

class AppointmentReportResponse(BaseModel):
    total_appointments: int
    scheduled: int
    completed: int
    cancelled: int


# ==========================
# Patient Report
# ==========================

class PatientReportResponse(BaseModel):
    total_patients: int
    male: int
    female: int
    other: int


# ==========================
# Doctor Report
# ==========================

class DoctorReportResponse(BaseModel):
    total_doctors: int
    active_doctors: int
    total_departments: int