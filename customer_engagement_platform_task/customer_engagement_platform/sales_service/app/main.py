from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.deal import Deal
from app.routers.deals import router as deals_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Engagement Platform - Sales Service",
    description="API for managing sales deals and pipeline stages",
    version="1.0.0",
)

app.include_router(deals_router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "message": "Sales Service is running",
        "status": "healthy",
    }