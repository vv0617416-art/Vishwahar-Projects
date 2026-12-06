from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.analytics import Analytics
from app.routes.analytics import router as analytics_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Management - Analytics Service",
    description="Analytics and Reporting Microservice",
    version="1.0.0"
)


app.include_router(analytics_router)


@app.get("/")
def home():
    return {
        "message": "Analytics Service is running successfully"
    }