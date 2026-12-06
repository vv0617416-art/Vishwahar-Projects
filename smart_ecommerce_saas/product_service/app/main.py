
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import os

from app.core.database import Base, engine
from app.models import Category, Product

from app.routes.category import router as category_router
from app.routes.product import router as product_router


os.makedirs("uploads", exist_ok=True)

app = FastAPI(
    title="E-Commerce Product Catalogue Service",
    description="Product and Category Management",
    version="1.0.0"
)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(category_router)
app.include_router(product_router)


@app.get("/health")
def health_check():
    return {
        "status": "Product Catalogue Service is running"
    }
