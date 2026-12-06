from fastapi import FastAPI

from app.routes import analytics_router


app = FastAPI(
    title="E-Commerce Analytics Service",
    version="1.0.0",
    description="Business Analytics, Revenue Reports and Dashboard Management"
)


app.include_router(analytics_router)


@app.get("/")
def home():
    return {
        "message": "E-Commerce Analytics Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Analytics Service"
    }