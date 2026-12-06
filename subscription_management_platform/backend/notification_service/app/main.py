from fastapi import FastAPI

from app.core.database import Base, engine
from app.routes.notification import router as notification_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Subscription Notification Service",
    description="Handles customer notifications",
    version="1.0.0"
)

app.include_router(notification_router)


@app.get("/")
def home():
    return {
        "message": "Notification Service is running"
    }