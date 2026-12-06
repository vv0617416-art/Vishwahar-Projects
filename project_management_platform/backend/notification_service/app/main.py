from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Notification
from app.routes.notifications import router as notification_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Project Management - Notification Service",
    description="Email Notifications and Notification Management Microservice",
    version="1.0.0"
)

app.include_router(notification_router)


@app.get("/")
def root():
    return {
        "message": "Notification Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Notification Service"
    }