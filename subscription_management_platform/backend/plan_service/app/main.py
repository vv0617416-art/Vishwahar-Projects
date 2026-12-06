from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.plan import SubscriptionPlan
from app.routes.plans import router as plan_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Subscription Plan Service",
    version="1.0.0"
)

app.include_router(plan_router)


@app.get("/")
def home():
    return {
        "message": "Subscription Plan Service Running"
    }