from pydantic import BaseModel


class StudentReportResponse(BaseModel):
    id: int
    full_name: str
    email: str
    organization: str
    role: str


class CourseReportResponse(BaseModel):
    id: int
    title: str
    instructor: str
    price: float


class PaymentReportResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    amount: float
    payment_status: str


class CertificateReportResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    certificate_number: str


class DashboardSummaryResponse(BaseModel):
    total_students: int
    total_instructors: int
    total_courses: int
    total_enrollments: int
    total_payments: int
    total_certificates: int
    total_revenue: float