from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import AnalyticsReport
from app.routes.analytics import router as analytics_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Project Management - Analytics Service",
    description="Project and Task Analytics Microservice",
    version="1.0.0"
)

app.include_router(analytics_router)


@app.get("/")
def root():
    return {
        "message": "Analytics Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Analytics Service"
    }