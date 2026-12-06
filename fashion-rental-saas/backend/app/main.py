from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database.base import Base
from app.database.database import engine

from app.api.test import router as test_router
from app.api.auth import router as auth_router
from app.api.products import router as product_router
from app.api.rentals import router as rental_router
from app.api.subscriptions import router as subscription_router
from app.api.stylists import router as stylist_router
from app.api.consultations import router as consultation_router
from app.api.payments import router as payment_router
from app.api.test_email import router as email_router
from app.api.dashboard import router as dashboard_router
from app.api.reviews import router as review_router
from app.api.wishlist import router as wishlist_router
from app.api.analytics import router as analytics_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Fashion Rental SaaS"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files
app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

# Routers
app.include_router(auth_router)
app.include_router(test_router)
app.include_router(product_router)
app.include_router(rental_router)
app.include_router(subscription_router)
app.include_router(stylist_router)
app.include_router(consultation_router)
app.include_router(payment_router)
app.include_router(email_router)
app.include_router(dashboard_router)
app.include_router(review_router)
app.include_router(wishlist_router)
app.include_router(analytics_router)

@app.get("/")
def root():
    return {
        "message": "API Running"
    }