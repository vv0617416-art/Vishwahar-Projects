from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.customer import Customer
from app.routes.customer import router as customer_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CRM Customer Service",
    description="Customer management, search, filtering and CRUD APIs",
    version="1.0.0",
)

app.include_router(customer_router)


@app.get("/")
def root():
    return {"message": "CRM Customer Service is running"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "customer",
    }