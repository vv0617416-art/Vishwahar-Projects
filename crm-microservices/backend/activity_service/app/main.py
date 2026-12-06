from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.activity import CustomerActivity
from app.routes.activity import router as activity_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CRM Activity Service",
    description="Manage customer calls, emails, meetings and interaction history",
    version="1.0.0",
)

app.include_router(activity_router)


@app.get("/")
def root():
    return {"message": "CRM Activity Service is running"}


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "activity",
    }