
from fastapi import FastAPI

from app.db.database import Base, engine
from app.models.ticket import Ticket
from app.routers.tickets import router as tickets_router


app = FastAPI(
    title="Support Ticket Management Service",
    description="Create, view and update support tickets",
    version="1.0.0",
)

Base.metadata.create_all(bind=engine)

app.include_router(tickets_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Ticket Management Service is running",
        "status": "success",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "service": "ticket_service",
        "status": "healthy",
    }
