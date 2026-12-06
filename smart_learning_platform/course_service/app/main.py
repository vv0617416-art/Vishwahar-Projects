
from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.course import Course
from app.routes.courses import router as course_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Smart Learning - Course Management Service",
    description="Course Management Microservice",
    version="1.0.0"
)


app.include_router(course_router)


@app.get("/")
def home():

    return {
        "message": "Smart Learning Course Service Running"
    }
