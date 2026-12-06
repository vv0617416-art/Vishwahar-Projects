
from fastapi import FastAPI

from app.core.config import settings
from app.routes.analytics import router as analytics_router


app = FastAPI(
    title=settings.APP_NAME,
    description="Healthcare Analytics Management Microservice",
    version="1.0.0"
)


app.include_router(analytics_router)


@app.get("/")
def root():
    return {
        "message": "Healthcare Analytics Service Running",
        "service": "Analytics Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
