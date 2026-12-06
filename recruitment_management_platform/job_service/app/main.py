from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.job import Job
from app.routes.jobs import router as jobs_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Recruitment Job Management Service",
    version="1.0.0"
)

app.include_router(jobs_router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}