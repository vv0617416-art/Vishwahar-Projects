
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.vendors import router as vendors_router
from app.routes.rfqs import router as rfqs_router
from app.routes.quotations import router as quotations_router
from app.routes.users import router as users_router
from app.routes.evaluations import router as evaluations_router
from app.routes import purchase_orders
from app.routes import audit_logs
from app.routes import departments
from app.routes import notifications
from app.routes import dashboard
from app.routes import webhook_logs


app = FastAPI(
    title="Procurement & Vendor Bidding SaaS",
    description="Procurement, RFQ, vendor bidding and purchase order management APIs",
    version="1.0.0",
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
app.include_router(users_router)
app.include_router(departments.router)
app.include_router(vendors_router)
app.include_router(rfqs_router)
app.include_router(quotations_router)
app.include_router(evaluations_router)
app.include_router(purchase_orders.router)
app.include_router(audit_logs.router)
app.include_router(notifications.router)
app.include_router(dashboard.router)
app.include_router(webhook_logs.router)


@app.get("/")
def root():
    return {
        "message": "Procurement SaaS API is running",
        "status": "success",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
