from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.property import router as property_router
from app.routers.rental_application import (
    router as rental_application_router
)
from app.routers.lease import router as lease_router
from app.routers.payment import router as payment_router
from app.routers.maintenance_staff import (
    router as maintenance_staff_router
)
from app.routers.maintenance_request import (
    router as maintenance_request_router
)
from app.routers.dashboard import router as dashboard_router
from app.routers.report import router as report_router
import app.core.cloudinary_config

app = FastAPI(
    title="Real Estate Property Management SaaS"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication
app.include_router(auth_router)

# Property Management
app.include_router(property_router)

# Rental Applications
app.include_router(rental_application_router)

# Lease Management
app.include_router(lease_router)

# Payments
app.include_router(payment_router)

# Maintenance Staff
app.include_router(maintenance_staff_router)

# Maintenance Requests
app.include_router(maintenance_request_router)

# Dashboard
app.include_router(dashboard_router)

# Reports
app.include_router(report_router)


@app.get("/")
def root():
    return {
        "message": "Real Estate Property Management SaaS API is Running Successfully"
    }