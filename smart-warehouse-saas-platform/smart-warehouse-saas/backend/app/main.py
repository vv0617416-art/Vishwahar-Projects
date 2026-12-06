from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.organizations import router as organization_router
from app.routes.warehouses import router as warehouse_router
from app.routes.users import router as user_router
from app.routes.suppliers import router as supplier_router
from app.routes.products import router as product_router
from app.routes.purchase_orders import router as purchase_order_router
from app.routes.sales_orders import router as sales_order_router
from app.routes.stock_transfers import router as stock_transfer_router
from app.routes.payments import router as payment_router
from app.routes.dashboard import router as dashboard_router

app = FastAPI(
    title="Smart Warehouse & Inventory Management SaaS",
    description="Multi-tenant Warehouse and Inventory Management API",
    version="1.0.0",
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # React Vite
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static",
)



app.include_router(auth_router)
app.include_router(organization_router)
app.include_router(warehouse_router)
app.include_router(user_router)
app.include_router(supplier_router)
app.include_router(product_router)
app.include_router(purchase_order_router)
app.include_router(sales_order_router)
app.include_router(stock_transfer_router)
app.include_router(payment_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {
        "message": "Smart Warehouse API is running successfully"
    }



@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }