from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.user import User
from app.models.token_blacklist import TokenBlacklist
from app.routers.auth import router as auth_router
from app.routers.admin_users import router as admin_users_router
from app.routers.team import router as team_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Engagement Platform - Auth Service",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(admin_users_router)
app.include_router(team_router)


@app.get("/")
def health_check():
    return {"message": "Auth Service is running"}
