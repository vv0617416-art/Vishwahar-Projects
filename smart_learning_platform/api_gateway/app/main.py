
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.routes import (
    auth,
    courses,
    enrollments,
    assessments,
    notifications,
    analytics
)


app = FastAPI(
    title="Smart Learning - Complete API Gateway",
    description="Single Entry Point for All Smart Learning Microservices",
    version="1.0.0"
)


# Custom HTTP Middleware
@app.middleware("http")
async def request_middleware(request: Request, call_next):

    start_time = time.time()

    response = await call_next(request)

    process_time = time.time() - start_time

    response.headers["X-Process-Time"] = str(
        round(process_time, 4)
    )

    print(
        f"{request.method} {request.url.path} "
        f"Status: {response.status_code} "
        f"Time: {process_time:.4f}s"
    )

    return response


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Include All Microservice Routes
app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(enrollments.router)
app.include_router(assessments.router)
app.include_router(notifications.router)
app.include_router(analytics.router)


# Gateway Root
@app.get("/", tags=["Gateway"])
async def gateway_home():

    return {
        "message": "Smart Learning API Gateway is running",
        "services": {
            "auth": "http://127.0.0.1:8001",
            "courses": "http://127.0.0.1:8002",
            "enrollments": "http://127.0.0.1:8003",
            "assessments": "http://127.0.0.1:8004",
            "notifications": "http://127.0.0.1:8005",
            "analytics": "http://127.0.0.1:8006"
        },
        "documentation": "/docs"
    }


# Gateway Health Check
@app.get("/health", tags=["Gateway"])
async def health_check():

    return {
        "status": "healthy",
        "service": "API Gateway"
    }
