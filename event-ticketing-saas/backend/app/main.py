from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routes.auth import router as auth_router
from app.routes.organizations import router as organization_router
from app.routes.events import router as event_router
from app.routes.ticket_types import router as ticket_type_router
from app.routes.bookings import router as booking_router
from app.routes.payments import router as payment_router
from app.routes.tickets import router as ticket_router
from app.routes.event_staff import router as event_staff_router
from app.routes.dashboard import router as dashboard_router
from app.routes.subscription import router as subscription_router


app = FastAPI(
    title="Event Management & Ticketing SaaS",
    version="1.0.0"
)




app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)





app.mount(
    "/qr_codes",
    StaticFiles(directory="qr_codes"),
    name="qr_codes"
)


app.mount(
    "/pdf_tickets",
    StaticFiles(directory="pdf_tickets"),
    name="pdf_tickets"
)



app.include_router(auth_router)

app.include_router(organization_router)

app.include_router(event_router)

app.include_router(ticket_type_router)

app.include_router(booking_router)

app.include_router(payment_router)

app.include_router(ticket_router)

app.include_router(event_staff_router)

app.include_router(dashboard_router)


app.include_router(subscription_router)




@app.get("/")
def root():
    return {
        "message": "Event Management & Ticketing SaaS API Running"
    }