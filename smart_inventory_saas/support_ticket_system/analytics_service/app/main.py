
from fastapi import FastAPI

from app.core.config import settings
from app.routers.analytics import router as analytics_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Analytics API for the Support Ticket Management System",
    version="1.0.0",
)

app.include_router(analytics_router)


@app.get("/")
def root():
    return {
        "message": "Support Ticket Analytics Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "analytics_service",
    }
