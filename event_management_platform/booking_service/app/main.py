from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import booking
from app.routes.bookings import router as booking_router


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Event Management - Booking Service",
    description="Booking Management Microservice",
    version="1.0.0"
)

app.include_router(booking_router)


@app.get("/")
def home():
    return {"message": "Booking Service is running"}