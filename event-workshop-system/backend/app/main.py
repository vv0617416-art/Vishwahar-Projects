from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.workshops import router as workshop_router
from app.routers.registrations import router as registration_router
from app.routers.payments import router as payment_router
from app.routers.dashboard import router as dashboard_router


app = FastAPI(
    title="Event Workshop Registration & Management System",
    description="Event Workshop Registration and Management API",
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
app.include_router(workshop_router)
app.include_router(registration_router)
app.include_router(payment_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {
        "message": "Event Workshop Management API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }