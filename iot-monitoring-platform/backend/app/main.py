from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, users
from app.routers import organizations
from app.routers import sites
from app.routers import devices
from app.routers import readings
from app.routers import alert_rules
from app.routers import alerts
from app.routers import maintenance
from app.routers import notifications
from app.routers import dashboard
from app.routers import websocket

app = FastAPI(
    title=settings.APP_NAME,
    description="IoT Device Monitoring & Predictive Maintenance SaaS Platform",
    version="1.0.0",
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


app.include_router(auth.router)
app.include_router(organizations.router)
app.include_router(users.router)
app.include_router(sites.router)
app.include_router(devices.router)
app.include_router(readings.router)
app.include_router(alert_rules.router)
app.include_router(alerts.router)
app.include_router(maintenance.router)
app.include_router(notifications.router)
app.include_router(dashboard.router)
app.include_router(websocket.router)

@app.get("/", tags=["Health"])
def root():
    return {
        "message": "IoT Monitoring Platform API is running",
        "status": "healthy",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
    }