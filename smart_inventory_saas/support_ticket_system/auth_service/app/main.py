
from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.user import User
from app.routers.auth import router as auth_router


app = FastAPI(
    title="Support Ticket - Authentication Service",
    description="User registration, login, JWT authentication and user details",
    version="1.0.0",
)


# Create database tables
Base.metadata.create_all(bind=engine)


# Register authentication routes
app.include_router(auth_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Authentication Service is running",
        "status": "success",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "service": "auth_service",
        "status": "healthy",
    }
