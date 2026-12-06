from fastapi import FastAPI

from app.core.database import engine, Base

from app.models.user import User

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router


app = FastAPI(
    title="E-Commerce Authentication Service",
    description="Authentication and User Management",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(users_router)


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "Authentication Service"
    }