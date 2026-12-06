from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.gateway import router


app = FastAPI(
    title="Recruitment Management Platform - API Gateway",
    version="1.0.0",
    description="Single entry point for recruitment microservices",
)


# CORS Configuration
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


# Gateway Routes
app.include_router(router)


# Health Check
@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "api_gateway",
    }