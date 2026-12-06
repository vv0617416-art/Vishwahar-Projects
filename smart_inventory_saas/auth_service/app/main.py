from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.user import User
from app.routers.auth import router as auth_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Inventory - Auth Service")

app.include_router(auth_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "auth"}