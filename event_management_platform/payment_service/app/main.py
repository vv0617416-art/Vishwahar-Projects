from fastapi import FastAPI

from app.core.database import Base, engine

from app.models.payment import Payment

from app.routes.payments import router as payment_router


# Create Database Tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Management - Payment Service",
    description="Payment Management Microservice",
    version="1.0.0"
)


# Register Payment Router
app.include_router(payment_router)


@app.get("/")
def home():

    return {
        "message": "Payment Service is running successfully"
    }