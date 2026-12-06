from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import (
    Base,
    engine
)

from app.models import user
from app.models import property
from app.models import booking
from app.models import review
from app.models import property_image

from app.routers import auth
from app.routers import property
from app.routers import booking
from app.routers import review
from app.routers import upload
from app.routers import dashboard
from app.routers import payment
from app.routers import availability
from app.routers import admin

Base.metadata.create_all(bind=engine)

app = FastAPI()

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

# STATIC FILES
app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

# ROUTERS
app.include_router(auth.router)
app.include_router(property.router)
app.include_router(booking.router)
app.include_router(review.router)
app.include_router(dashboard.router)
app.include_router(upload.router)
app.include_router(payment.router)
app.include_router(availability.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {
        "message": "Vacation Rental SaaS API"
    }