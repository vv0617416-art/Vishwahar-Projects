from fastapi import FastAPI

from app.core.database import Base, engine
from app.routes.analytics import router as analytics_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Subscription Analytics Service",
    description="Provides subscription platform analytics",
    version="1.0.0"
)

app.include_router(analytics_router)


@app.get("/")
def home():
    return {
        "message": "Analytics Service is running"
    }