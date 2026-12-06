from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
import time

from app.routes.auth import router as auth_router
from app.routes.organization import router as organization_router
from app.routes.course import router as course_router
from app.routes.lesson import router as lesson_router
from app.routes.enrollment import router as enrollment_router
from app.routes.quiz import router as quiz_router
from app.routes.question import router as question_router
from app.routes.quiz_attempt import router as quiz_attempt_router
from app.routes.quiz_submission import router as quiz_submission_router
from app.routes.quiz_result import router as quiz_result_router
from app.routes.assignment import router as assignment_router
from app.routes.assignment_submission import router as assignment_submission_router
from app.routes.assignment_result import router as assignment_result_router
from app.routes.certificate import router as certificate_router
from app.routes.announcement import router as announcement_router
from app.routes.notification import router as notification_router
from app.routes.payment import router as payment_router
from app.routes.dashboard import router as dashboard_router
from app.routes.reports import router as reports_router
from app.routes.exam import router as exam_router
from app.routes.exam_question import router as exam_question_router
from app.routes.exam_attempt import router as exam_attempt_router
from app.routes.exam_submission import router as exam_submission_router
from app.routes.exam_result import router as exam_result_router
from app.routes.instructor_dashboard import (
    router as instructor_dashboard_router,
)
from app.routes.result import router as result_router
from app.routes.user import router as user_router
app = FastAPI(
    title="Smart Learning & Examination Management SaaS",
    version="1.0.0",
    description="Backend API for Smart Learning & Examination Management SaaS",
)

# =====================================================
# CORS Middleware
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# GZip Middleware
# =====================================================

app.add_middleware(
    GZipMiddleware,
    minimum_size=1000,
)

# =====================================================
# Trusted Host Middleware
# =====================================================

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=[
        "localhost",
        "127.0.0.1",
        "*",
    ],
)

# =====================================================
# Request Logging Middleware
# =====================================================

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()

    response = await call_next(request)

    process_time = round(time.time() - start_time, 4)

    print(
        f"{request.method} "
        f"{request.url.path} "
        f"Status: {response.status_code} "
        f"Time: {process_time}s"
    )

    return response

# =====================================================
# Routers
# =====================================================

app.include_router(auth_router)
app.include_router(organization_router)
app.include_router(course_router)
app.include_router(lesson_router)
app.include_router(enrollment_router)
app.include_router(quiz_router)
app.include_router(question_router)
app.include_router(quiz_attempt_router)
app.include_router(quiz_submission_router)
app.include_router(quiz_result_router)
app.include_router(assignment_router)
app.include_router(assignment_submission_router)
app.include_router(assignment_result_router)
app.include_router(certificate_router)
app.include_router(announcement_router)
app.include_router(notification_router)
app.include_router(payment_router)
app.include_router(dashboard_router)
app.include_router(reports_router)
app.include_router(exam_router)
app.include_router(exam_question_router)
app.include_router(exam_attempt_router)
app.include_router(exam_submission_router)
app.include_router(exam_result_router)
app.include_router(result_router)
app.include_router(instructor_dashboard_router)
app.include_router(user_router)
# =====================================================
# Root Endpoint
# =====================================================

@app.get("/")
def root():
    return {
        "message": "Smart Learning & Examination Management SaaS API Running"
    }

# =====================================================
# Health Check
# =====================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Smart Learning & Examination Management SaaS",
    }