
from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine
from app.models.notification import Notification
from app.routes.notifications import router as notifications_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Healthcare Notification Management Microservice",
    version="1.0.0"
)


app.include_router(notifications_router)


@app.get("/")
def root():
    return {
        "message": "Healthcare Notification Service Running",
        "service": "Notification Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
