from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.organizations import router as organization_router
from app.routes.users import router as user_router
from app.routes.customers import router as customer_router
from app.routes.destinations import router as destination_router
from app.routes.tours import router as tour_router
from app.routes.itineraries import router as itinerary_router
from app.routes.bookings import router as booking_router
from app.routes.payments import router as payment_router

from app.routes import vendors
from app.routes import booking_services
from app.routes import documents
from app.routes import reviews
from app.routes import admin


app = FastAPI(
    title="Travel & Tour Operations SaaS Platform",
    version="1.0.0"
)




app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




app.include_router(auth_router)

app.include_router(organization_router)

app.include_router(user_router)

app.include_router(destination_router)

app.include_router(customer_router)

app.include_router(tour_router)

app.include_router(itinerary_router)

app.include_router(booking_router)

app.include_router(payment_router)

app.include_router(vendors.router)

app.include_router(booking_services.router)

app.include_router(documents.router)

app.include_router(reviews.router)

app.include_router(admin.router)



@app.get("/")
def root():
    return {
        "message": "Travel & Tour Operations SaaS API is running"
    }