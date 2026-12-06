from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.lawyers import router as lawyer_router
from app.api.consultations import router as consultation_router
from app.api.payments import router as payment_router
from app.api.cases import router as case_router
from app.api.documents import router as document_router
from app.api.invoices import router as invoice_router
from app.api.admin import router as admin_router

app = FastAPI(
    title="Legal Consultation & Case Management API",
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Routers
app.include_router(auth_router)
app.include_router(lawyer_router)
app.include_router(consultation_router)
app.include_router(payment_router)
app.include_router(case_router)
app.include_router(invoice_router)
app.include_router(document_router)
app.include_router(admin_router)

# Root Route
@app.get("/")
def root():
    return {
        "message": "Legal Consultation API Running Successfully"
    }

# Health Check Route
@app.get("/health")
def health():
    return {
        "status": "ok"
    }