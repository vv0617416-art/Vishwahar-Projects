from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer

from app.routers.gateway import router as gateway_router

security = HTTPBearer(auto_error=False)

app = FastAPI(
    title="Customer Engagement Platform - API Gateway",
    description=(
        "Central entry point for CRM microservices. "
        "Routes requests to authentication, customers, deals, "
        "activities, notifications, and analytics services."
    ),
    version="1.0.0",
    dependencies=[Depends(security)],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(gateway_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Customer Engagement Platform API Gateway is running",
        "status": "healthy",
    }
