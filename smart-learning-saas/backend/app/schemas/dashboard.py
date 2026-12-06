from pydantic import BaseModel


class AdminDashboardResponse(BaseModel):
    total_students: int
    total_instructors: int
    total_courses: int
    total_enrollments: int
    total_assignments: int
    total_certificates: int
    total_payments: int
    total_revenue: float


class InstructorDashboardResponse(BaseModel):
    total_courses: int
    total_students: int
    total_assignments: int
    total_quiz_attempts: int


class StudentDashboardResponse(BaseModel):
    enrolled_courses: int
    completed_courses: int
    certificates_earned: int
    pending_assignments: int
    quiz_attempts: int