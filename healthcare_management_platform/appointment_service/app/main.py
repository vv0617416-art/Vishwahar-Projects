
from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine

from app.models.appointment import Appointment

from app.routes.appointments import router as appointment_router


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Appointment Booking and Management Microservice",
    version="1.0.0"
)


# Register routes
app.include_router(appointment_router)


@app.get("/")
def root():
    return {
        "message": "Healthcare Appointment Management Service Running",
        "service": "Appointment Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
