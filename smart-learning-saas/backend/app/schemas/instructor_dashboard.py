from pydantic import BaseModel


class InstructorDashboardResponse(BaseModel):
    total_courses: int
    total_lessons: int
    total_exams: int
    total_students: int
    total_assignments: int
    total_certificates: int