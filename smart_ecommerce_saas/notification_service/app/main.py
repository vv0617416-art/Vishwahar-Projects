from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Notification

from app.routes.notification import router as notification_router


app = FastAPI(
    title="E-Commerce Notification Service",
    description="Email and Customer Notification Management",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(notification_router)


@app.get("/health")
def health_check():
    return {
        "status": "Notification Service is running"
    }