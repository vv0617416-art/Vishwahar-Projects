from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Project, ProjectMember
from app.routes.projects import router as project_router

app = FastAPI(
    title="Project Management - Project Service",
    description="Project Creation and Management Microservice",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(project_router)


@app.get("/")
def home():
    return {
        "message": "Project Management Service is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }