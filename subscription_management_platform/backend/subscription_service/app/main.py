from fastapi import FastAPI
from app.core.database import Base, engine
from app.models import Subscription
from app.routes.subscriptions import router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Subscription Management Service")

app.include_router(router)


@app.get("/")
def home():
    return {"message": "Subscription Management Service is running"}