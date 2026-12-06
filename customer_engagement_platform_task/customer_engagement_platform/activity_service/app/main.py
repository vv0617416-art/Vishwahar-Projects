from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.activity import Activity
from app.routers.activities import router as activities_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Engagement Platform - Activity Service",
    description="API for managing calls, meetings, emails, and follow-ups",
    version="1.0.0",
)

app.include_router(activities_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Activity Service is running",
        "status": "healthy",
    }