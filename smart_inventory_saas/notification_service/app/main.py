from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.notification import Notification
from app.routers.notifications import router as notifications_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Notification Service",
    version="1.0.0",
    lifespan=lifespan,
)

app.include_router(notifications_router)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "service": "notification"}