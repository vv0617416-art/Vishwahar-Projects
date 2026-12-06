from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.hospital import router as hospital_router
from app.routes.department import router as department_router
from app.routes.patient import router as patient_router
from app.routes.doctor import router as doctor_router
from app.routes.appointment import router as appointment_router
from app.routes.medical_record import router as medical_record_router
from app.routes.prescription import router as prescription_router
from app.routes.lab_test import router as lab_test_router
from app.routes.pharmacy import router as pharmacy_router
from app.routes.invoice import router as invoice_router
from app.routes.payment import router as payment_router
from app.routes.subscription import router as subscription_router
from app.routes.dashboard import router as dashboard_router
from app.routes.upload import router as upload_router
from app.routes.user import router as user_router
from app.routes.report import router as report_router
from app.routes import medicine_dispense

app = FastAPI(
    title="Hospital & Clinic Management SaaS"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.include_router(auth_router)
app.include_router(hospital_router)
app.include_router(department_router)
app.include_router(patient_router)
app.include_router(doctor_router)
app.include_router(appointment_router)
app.include_router(medical_record_router)
app.include_router(prescription_router)
app.include_router(lab_test_router)
app.include_router(pharmacy_router)
app.include_router(invoice_router)
app.include_router(payment_router)
app.include_router(subscription_router)
app.include_router(dashboard_router)
app.include_router(upload_router)
app.include_router(user_router)
app.include_router(report_router)
app.include_router(medicine_dispense.router)



@app.get("/")
def home():
    return {
        "message": "Hospital & Clinic Management SaaS API"
    }