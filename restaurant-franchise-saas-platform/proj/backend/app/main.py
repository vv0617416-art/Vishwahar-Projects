from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.franchise import router as franchise_router
from app.api.branch import router as branch_router
from app.api.employee import router as employee_router
from app.api.menu import router as menu_router
from app.api.inventory import router as inventory_router
from app.api.order import router as order_router
from app.api.payment import router as payment_router
from app.api.dashboard import router as dashboard_router
from app.api.email import router as email_router
from app.api.upload import router as upload_router

app = FastAPI(
    title="Restaurant Franchise SaaS"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router)
app.include_router(franchise_router)
app.include_router(branch_router)
app.include_router(employee_router)
app.include_router(menu_router)
app.include_router(inventory_router)
app.include_router(order_router)
app.include_router(payment_router)
app.include_router(dashboard_router)
app.include_router(email_router)
app.include_router(upload_router)


@app.get("/")
def root():
    return {
        "message": "Restaurant Franchise SaaS API"
    }