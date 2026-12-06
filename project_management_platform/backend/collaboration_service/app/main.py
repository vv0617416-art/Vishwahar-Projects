from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Comment, Discussion, DiscussionMember

from app.routes.comments import router as comments_router
from app.routes.discussions import router as discussions_router


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Project Management - Collaboration Service",
    version="1.0.0",
    description="Project Comments and Private Discussions Microservice"
)


app.include_router(comments_router)
app.include_router(discussions_router)


@app.get("/")
def root():
    return {
        "message": "Collaboration Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }