from fastapi import FastAPI

from app.core.database import engine, Base

from app.models import Profile, Address

from app.routes.profile import router as profile_router
from app.routes.address import router as address_router


app = FastAPI(
    title="E-Commerce User Management Service",
    description="Customer and Seller Profile Management",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.include_router(profile_router)
app.include_router(address_router)


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "User Management Service"
    }