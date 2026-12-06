from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.interview import Interview
from app.models.notification import Notification
from app.routes.interviews import router as interviews_router
from app.routes.notifications import router as notifications_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Interview & Notification Service",
    description="Schedule interviews and maintain candidate notifications",
    version="1.0.0",
)

app.include_router(interviews_router)
app.include_router(notifications_router)


@app.get("/health")
def health_check():
    return {"status": "healthy"}