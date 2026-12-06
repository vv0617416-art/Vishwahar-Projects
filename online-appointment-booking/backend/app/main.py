from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.services import router as services_router
from app.routers.availability import router as availability_router
from app.routers.appointments import router as appointments_router
from app.routers import payments
from app.routers import admin


app = FastAPI(
    title="Online Appointment & Service Booking System",
    version="1.0.0",
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(services_router)
app.include_router(availability_router)
app.include_router(appointments_router)
app.include_router(payments.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {
        "message": "Online Appointment & Service Booking API"
    }