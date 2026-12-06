from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine

from app.models.doctor import DoctorProfile
from app.models.availability import DoctorAvailability

from app.routes.doctors import router as doctor_router
from app.routes.availability import router as availability_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Doctor Profile and Availability Management Service",
    version="1.0.0"
)


app.include_router(doctor_router)
app.include_router(availability_router)


@app.get("/")
def root():

    return {
        "message": "Healthcare Doctor Management Service Running",
        "service": "Doctor Management Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }