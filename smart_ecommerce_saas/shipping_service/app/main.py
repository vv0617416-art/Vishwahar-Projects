from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Shipment
from app.routes import shipment_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="E-Commerce Shipping Service",
    version="1.0.0",
    description="Shipment Creation, Tracking and Delivery Management"
)


app.include_router(shipment_router)


@app.get("/")
def home():
    return {
        "message": "E-Commerce Shipping Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Shipping Service"
    }