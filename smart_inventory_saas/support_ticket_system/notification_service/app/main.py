
from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.notification import Notification
from app.routers.notifications import router as notifications_router


app = FastAPI(
    title="Support Ticket Notification Service",
    description="Create and manage support ticket notifications",
    version="1.0.0",
)


Base.metadata.create_all(bind=engine)

app.include_router(notifications_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Notification Service is running",
        "status": "success",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "service": "notification_service",
        "status": "healthy",
    }
