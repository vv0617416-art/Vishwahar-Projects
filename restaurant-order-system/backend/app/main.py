from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import (
    auth,
    cart,
    menu,
    orders,
    reservations,
    payments,
    analytics,
    email_test,
)


app = FastAPI(
    title="Restaurant Order & Table Reservation System",
    version="1.0.0",
)


# ============================================================
# CORS MIDDLEWARE
# ============================================================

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


# ============================================================
# ROUTES
# ============================================================

app.include_router(auth.router)
app.include_router(menu.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(reservations.router)
app.include_router(payments.router)
app.include_router(analytics.router)
app.include_router(email_test.router)


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():
    return {
        "message": "Restaurant Order & Table Reservation System API"
    }