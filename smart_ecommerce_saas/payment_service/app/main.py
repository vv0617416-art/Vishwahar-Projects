
from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Payment
from app.routes.payment import router as payment_router


app = FastAPI(
    title="E-Commerce Stripe Payment Service",
    description="Stripe Checkout and Webhook Payment Management",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(payment_router)


@app.get("/health")
def health_check():
    return {
        "status": "Stripe Payment Service is running"
    }
