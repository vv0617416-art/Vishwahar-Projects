from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.categories import router as category_router
from app.routers.expenses import router as expense_router
from app.routers.approvals import router as approval_router
from app.routers.payments import router as payment_router
from app.routers.dashboard import router as dashboard_router


app = FastAPI(
    title="Expense & Reimbursement Management System",
    description="Expense management and reimbursement API",
    version="1.0.0",
)


# --------------------------------------------------
# CORS MIDDLEWARE
# --------------------------------------------------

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


# --------------------------------------------------
# ROUTERS
# --------------------------------------------------

app.include_router(auth_router)
app.include_router(category_router)
app.include_router(expense_router)
app.include_router(approval_router)
app.include_router(payment_router)
app.include_router(dashboard_router)


# --------------------------------------------------
# ROOT
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Expense & Reimbursement Management System API is running"
    }