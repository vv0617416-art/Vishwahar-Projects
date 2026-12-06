
from fastapi import FastAPI

from app.core.database import Base, engine

from app.models.assessment import Assessment
from app.models.question import Question
from app.models.submission import Submission

from app.routes.assessments import router as assessment_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Smart Learning - Assessment Service",
    description="Online Assessment and Examination Microservice",
    version="1.0.0"
)


app.include_router(assessment_router)


@app.get("/")
def home():

    return {
        "message": "Smart Learning Assessment Service Running"
    }
