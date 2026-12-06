from fastapi import FastAPI
from app.db.database import Base, engine
from app.models import user
from app.routes import auth
from app.routes import auth, property
from app.routes import booking
from app.routes import lease
from app.routes import payment
from app.routes import analytics
from fastapi.middleware.cors import CORSMiddleware


Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(auth.router)
app.include_router(property.router)
app.include_router(booking.router)
app.include_router(lease.router)
app.include_router(payment.router)
app.include_router(analytics.router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # devக்கு ok
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Rental SaaS API Running 🚀"}