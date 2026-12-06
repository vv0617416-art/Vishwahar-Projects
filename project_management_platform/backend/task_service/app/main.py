from fastapi import FastAPI

from app.core.database import Base, engine

from app.models import Task, TaskDependency, TaskActivity

from app.routes.tasks import router as task_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Project Management - Task Service",
    description="Task Creation, Assignment and Dependency Management Microservice",
    version="1.0.0"
)


app.include_router(task_router)


@app.get("/")
def home():
    return {
        "message": "Task Management Service is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "Task Management Service"
    }