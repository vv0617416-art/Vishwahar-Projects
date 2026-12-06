from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.order import Order
from app.models.order_item import OrderItem
from app.routers.orders import router as orders_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Inventory - Order Service")

app.include_router(orders_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "orders"}