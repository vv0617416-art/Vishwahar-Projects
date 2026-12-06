from fastapi import FastAPI

from app.core.database import Base, engine
from app.models import Order, OrderItem

from app.routes.order import router as order_router


app = FastAPI(
    title="E-Commerce Order Management Service",
    description="Customer Orders and Order Fulfilment Management",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(order_router)


@app.get("/health")
def health_check():
    return {
        "status": "Order Management Service is running"
    }