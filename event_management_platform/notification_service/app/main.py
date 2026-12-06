from fastapi import FastAPI

from app.core.database import Base, engine

from app.models.notification import Notification

from app.routes.notifications import router as notification_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Management - Notification Service",
    description="Notification Management Microservice",
    version="1.0.0"
)


app.include_router(notification_router)


@app.get("/")
def home():

    return {
        "message": "Notification Service is running successfully"
    }