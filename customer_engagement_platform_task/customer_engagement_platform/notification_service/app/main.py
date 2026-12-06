from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.notification import Notification
from app.routers.notifications import router as notifications_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Engagement Platform - Notification Service",
    description="API for managing CRM notifications and read status",
    version="1.0.0",
)

app.include_router(notifications_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Notification Service is running",
        "status": "healthy",
    }