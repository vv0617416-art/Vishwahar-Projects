
from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.assignment import Assignment
from app.routers.assignments import router as assignments_router


app = FastAPI(
    title="Support Ticket Assignment Service",
    description="Ticket assignment and assignment history",
    version="1.0.0",
)

Base.metadata.create_all(bind=engine)

app.include_router(assignments_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Assignment Service is running",
        "status": "success",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "service": "assignment_service",
        "status": "healthy",
    }
