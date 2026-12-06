from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db.database import engine
from app.routes.auth import router as auth_router
from app.routes.trainers import router as trainer_router
from app import models
from app.routes.members import router as member_router
from app.routes.memberships import router as membership_router
from app.routes.classes import router as class_router
from app.routes.bookings import router as booking_router
from app.routes.attendance import router as attendance_router
from app.routes.workouts import router as workout_router
from app.routes.payments import router as payment_router
from app.routes.studios import router as studio_router
from app.routes.dashboard import router as dashboard_router


app = FastAPI(
    title="Fitness & Wellness Studio SaaS"
)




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




app.include_router(auth_router)
app.include_router(trainer_router)
app.include_router(member_router)
app.include_router(membership_router)
app.include_router(class_router)
app.include_router(booking_router)
app.include_router(attendance_router)
app.include_router(workout_router)
app.include_router(payment_router)
app.include_router(studio_router)
app.include_router(dashboard_router)




@app.get("/")
def home():

    try:
        with engine.connect():

            return {
                "message": "Fitness SaaS API and Database are connected"
            }

    except Exception as e:

        return {
            "error": str(e)
        }