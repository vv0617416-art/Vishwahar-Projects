
from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine

from app.models.record import PatientRecord
from app.routes.records import router as records_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Patient Medical Records Management Microservice",
    version="1.0.0"
)


app.include_router(records_router)


@app.get("/")
def root():
    return {
        "message": "Healthcare Patient Records Service Running",
        "service": "Patient Records Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
