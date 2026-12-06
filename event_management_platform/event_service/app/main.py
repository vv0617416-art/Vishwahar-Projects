from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.event import Event
from app.routes.events import router as event_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Management - Event Service",
    description="Event Management Microservice",
    version="1.0.0"
)


app.include_router(event_router)


@app.get("/")
def home():
    return {
        "message": "Event Service is running"
    }