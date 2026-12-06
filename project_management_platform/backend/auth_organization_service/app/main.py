from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import User, Organization, OrganizationMember

from app.routes.auth import router as auth_router
from app.routes.organizations import router as organization_router

app = FastAPI(
    title="Project Management - Auth & Organization Service",
    description="Authentication and Organization Management Microservice",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(organization_router)


@app.get("/")
def home():
    return {
        "message": "Auth & Organization Service is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }