from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.profile import CandidateProfile
from app.models.application import JobApplication
from app.routes.profiles import router as profiles_router
from app.routes.applications import router as applications_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Candidate & Application Service",
    description="Candidate profiles and job application management",
    version="1.0.0",
)

app.include_router(profiles_router)
app.include_router(applications_router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}