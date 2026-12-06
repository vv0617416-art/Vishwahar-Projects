from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.db.database import (
    Base,
    engine
)

from app.models.user import User
from app.models.event import Event
from app.models.booking import Booking
from app.models.payment import Payment
from app.routes.user import router as user_router

from app.routes.auth import (
    router as auth_router
)

from app.routes.admin import (
    router as admin_router
)

from app.routes.events import (
    router as event_router
)

from app.routes.bookings import (
    router as booking_router
)

from app.routes.payments import (
    router as payment_router
)

from app.routes.analytics import (
    router as analytics_router
)

from app.routes.notifications import (
    router as notification_router
)
from app.routes.tickets import (
    router as ticket_router
)

Base.metadata.create_all(bind=engine)

app = FastAPI()


# CORS
app.add_middleware(
    CORSMiddleware,

    allow_origins=["*"],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ROUTES
app.include_router(auth_router)

app.include_router(admin_router)

app.include_router(event_router)

app.include_router(booking_router)

app.include_router(payment_router)

app.include_router(analytics_router)

app.include_router(notification_router)

app.include_router(ticket_router)

app.include_router(user_router)


@app.get("/")
def root():

    return {
        "message": "Event Booking API Running"
    }