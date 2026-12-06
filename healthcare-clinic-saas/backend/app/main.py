from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.test import router as test_router
from app.api.doctors import router as doctor_router
from app.api.patients import router as patient_router
from app.api.appointments import router as appointment_router
from app.api.medical_records import router as medical_record_router
from app.api.prescriptions import router as prescription_router
from app.api.invoices import router as invoice_router
from app.api.payments import router as payment_router
from app.api.dashboard import router as dashboard_router
from app.api.reports import router as reports_router
from app.api import users

app = FastAPI(
    title="Healthcare Clinic SaaS"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router)
app.include_router(test_router)

app.include_router(doctor_router)
app.include_router(patient_router)

app.include_router(appointment_router)
app.include_router(medical_record_router)
app.include_router(prescription_router)

app.include_router(invoice_router)
app.include_router(payment_router)

app.include_router(dashboard_router)
app.include_router(reports_router)
app.include_router(users.router)


@app.get("/")
def home():
    return {
        "message": "Healthcare SaaS Running"
    }