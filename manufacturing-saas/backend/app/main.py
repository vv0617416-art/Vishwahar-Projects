from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.materials import router as materials_router
from app.routes.machines import router as machines_router
from app.routes.machine_assignments import (
    router as machine_assignment_router,
)
from app.routes.production_orders import (
    router as production_order_router,
)
from app.routes.operator_assignments import (
    router as operator_assignment_router,
)
from app.routes.production_batches import (
    router as production_batch_router,
)
from app.routes.material_consumption import (
    router as material_consumption_router,
)
from app.routes.production_quantity import (
    router as production_quantity_router,
)
from app.routes.quality_parameters import (
    router as quality_parameters_router,
)
from app.routes.quality_inspections import (
    router as quality_inspections_router,
)
from app.routes.rework import router as rework_router
from app.routes.defects import router as defects_router
from app.routes.inventory import router as inventory_router
from app.routes.analytics import router as analytics_router
from app.routes import reports
from app.routes import pdf_reports
from app.routes.organizations import (
    router as organizations_router,
)
from app.routes.products import router as products_router
from app.routes.bill_of_materials import (
    router as bill_of_materials_router,
)


app = FastAPI(
    title="Manufacturing Production & Quality Control SaaS"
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
app.include_router(organizations_router)




app.include_router(products_router)
app.include_router(materials_router)
app.include_router(bill_of_materials_router)



app.include_router(machines_router)
app.include_router(machine_assignment_router)




app.include_router(production_order_router)
app.include_router(production_batch_router)
app.include_router(material_consumption_router)
app.include_router(operator_assignment_router)
app.include_router(production_quantity_router)




app.include_router(quality_inspections_router)
app.include_router(quality_parameters_router)
app.include_router(defects_router)
app.include_router(rework_router)




app.include_router(inventory_router)




app.include_router(analytics_router)
app.include_router(reports.router)
app.include_router(pdf_reports.router)




@app.get("/")
def root():
    return {
        "message": "Manufacturing SaaS API is running"
    }