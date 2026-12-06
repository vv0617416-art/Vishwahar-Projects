from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.product import Product
from app.models.stock_movement import StockMovement
from app.routers.products import router as products_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Inventory - Inventory Service")

app.include_router(products_router)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "inventory",
    }