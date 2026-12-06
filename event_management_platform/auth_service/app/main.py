from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.user import User
from app.routes.auth import router as auth_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Management - Auth Service",
    description="Authentication and Authorization Microservice",
    version="1.0.0"
)


app.include_router(auth_router)


@app.get("/")
def home():

    return {
        "message": "Auth Service is running"
    }