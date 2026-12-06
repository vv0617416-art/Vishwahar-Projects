from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Payment, ProcessedWebhook
from app.routes.payments import router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Payment Service")

app.include_router(router)


@app.get("/")
def home():
    return {"message": "Payment Service is running"}