
from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.enrollment import Enrollment

from app.routes.enrollments import router as enrollment_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Smart Learning - Enrollment Service",
    description="Student Course Enrollment Microservice",
    version="1.0.0"
)


app.include_router(enrollment_router)


@app.get("/")
def home():

    return {
        "message": "Smart Learning Enrollment Service Running"
    }
