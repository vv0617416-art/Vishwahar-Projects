from fastapi import FastAPI

from app.core.config import settings
from app.core.database import Base, engine

from app.models.user import User

from app.routes.auth import router as auth_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description="Authentication and User Management Microservice",
    version="1.0.0"
)


app.include_router(auth_router)


@app.get("/")
def root():

    return {
        "message": "Healthcare Authentication Service Running",
        "service": "Auth Service",
        "status": "Active"
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }