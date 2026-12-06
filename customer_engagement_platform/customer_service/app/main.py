from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.customer import Customer
from app.routers.customer import router as customer_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Engagement Platform - Customer Service",
    description="API for managing CRM customers",
    version="1.0.0",
)

app.include_router(customer_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Customer Service is running",
        "status": "healthy",
    }