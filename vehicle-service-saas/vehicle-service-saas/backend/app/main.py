from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import Base, engine

from app.routes.auth import router as auth_router
from app.routes.service_center import router as service_center_router
from app.routes.user import router as user_router
from app.routes.vehicle import router as vehicle_router
from app.routes.service_appointment import router as appointment_router
from app.routes.work_order import router as work_order_router
from app.routes.spare_part import router as spare_part_router
from app.routes.invoice import router as invoice_router
from app.routes.payment import router as payment_router
from app.routes.dashboard import router as dashboard_router
from app.routes.pdf import router as pdf_router
from app.routes.report import router as report_router
from app.routes.mechanic import router as mechanic_router
app = FastAPI(
    title="Vehicle Service & Garage Management SaaS",
    version="1.0.0"
)


Base.metadata.create_all(bind=engine)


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
app.include_router(service_center_router)
app.include_router(user_router)
app.include_router(vehicle_router)
app.include_router(appointment_router)
app.include_router(work_order_router)
app.include_router(spare_part_router)
app.include_router(invoice_router)
app.include_router(payment_router)
app.include_router(dashboard_router)
app.include_router(pdf_router)
app.include_router(report_router)
app.include_router(mechanic_router)

@app.get("/")
def root():
    return {
        "message": "Vehicle Service & Garage Management SaaS API"
    }