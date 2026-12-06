from fastapi import FastAPI

from app.core.database import Base, engine

from app.models import Inventory

from app.routes.inventory import router as inventory_router


app = FastAPI(
    title="E-Commerce Inventory Management Service",
    description="Product Stock and Inventory Management",
    version="1.0.0"
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(inventory_router)


@app.get("/health")
def health_check():
    return {
        "status": "Inventory Management Service is running"
    }