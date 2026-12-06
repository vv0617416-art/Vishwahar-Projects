from fastapi import FastAPI

from app.routers.analytics import router as analytics_router

app = FastAPI(
    title="Customer Engagement Platform - Analytics Service",
    description="Dashboard statistics across CRM microservices",
    version="1.0.0",
)

app.include_router(analytics_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Analytics Service is running",
        "status": "healthy",
    }