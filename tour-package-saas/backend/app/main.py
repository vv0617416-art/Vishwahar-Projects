from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models


from app.routes.auth import router as auth_router
from app.routes.package import router as package_router
from app.routes.booking import router as booking_router
from app.routes.traveler import router as traveler_router
from app.routes.payment import router as payment_router
from app.routes.refund import router as refund_router
from app.routes.upload import router as upload_router
from app.routes.pdf import router as pdf_router
from app.routes.guide import router as guide_router
from app.routes.guide_profile import router as guide_profile_router
from app.routes.dashboard import router as dashboard_router

app = FastAPI(
    title="Travel & Tour Package Management SaaS API",
    version="1.0.0",
    description="Backend API for Travel & Tour Package Management SaaS Platform"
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


app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    package_router,
    prefix="/packages",
    tags=["Packages"]
)

app.include_router(
    booking_router,
    prefix="/bookings",
    tags=["Bookings"]
)

app.include_router(
    traveler_router,
    prefix="/travelers",
    tags=["Travelers"]
)

app.include_router(
    payment_router,
    prefix="/payments",
    tags=["Payments"]
)

app.include_router(
    refund_router,
    prefix="/refunds",
    tags=["Refunds"]
)

app.include_router(
    upload_router,
    prefix="/upload",
    tags=["Upload"]
)

app.include_router(
    pdf_router,
    prefix="/pdf",
    tags=["PDF"]
)

app.include_router(
    guide_router,
    prefix="/guides",
    tags=["Tour Guides"]
)

app.include_router(
    guide_profile_router,
    prefix="/guides",
    tags=["Tour Guides"]
)

app.include_router(
    dashboard_router,
    prefix="/dashboard",
    tags=["Dashboard"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to Travel & Tour Package Management SaaS API"
    }




@app.get("/health")
def health_check():
    return {
        "status": "success",
        "message": "API is running successfully"
    }