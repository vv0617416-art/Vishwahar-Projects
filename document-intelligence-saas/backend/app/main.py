
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.db.database import engine
from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.workspaces import router as workspaces_router
from app.routers.workspace_members import router as workspace_members_router
from app.routers.documents import router as documents_router
from app.routers.collections import router as collections_router
from app.routers.search import router as search_router
from app.routers.chat import router as chat_router
from app.routers.notifications import router as notifications_router
from app.routers.dashboard import router as dashboard_router
from app.routers.workspace_invitations import (
    router as workspace_invitations_router,
)



app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "AI-Powered Document Intelligence and "
        "Knowledge Management SaaS Platform"
    ),
    version="1.0.0",
)
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(workspaces_router)
app.include_router(workspace_members_router)
app.include_router(documents_router)
app.include_router(collections_router)
app.include_router(search_router)
app.include_router(chat_router)
app.include_router(notifications_router)
app.include_router(dashboard_router)
app.include_router(workspace_invitations_router)

@app.get("/", tags=["General"])
def root():
    return {
        "message": "Document Intelligence API is running",
        "status": "success",
        "version": "1.0.0",
    }


@app.get("/health", tags=["General"])
def health_check():
    return {
        "status": "healthy",
        "message": "API is running",
    }


@app.get("/health/database", tags=["Database"])
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "database": "connected",
        }

    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        ) from exc

