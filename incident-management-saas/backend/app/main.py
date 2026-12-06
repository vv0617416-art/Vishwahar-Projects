
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers.auth import router as auth_router
from app.routers.incidents import router as incidents_router
from app.routers.users import router as users_router
from app.routers.sla import router as sla_router
from app.routers.notifications import router as notifications_router
from app.routers.attachments import router as attachments_router
from app.routers.escalations import router as escalations_router
from app.routers.audit import router as audit_router
from app.routers.dashboard import router as dashboard_router
from app.routers.websocket import router as websocket_router
from app.routers.incident_settings import router as incident_settings_router

app = FastAPI(title=settings.APP_NAME)

# CORS Middleware: Allow the React frontend to access the API.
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

# Register API routers
app.include_router(auth_router)
app.include_router(incidents_router)
app.include_router(users_router)
app.include_router(sla_router)
app.include_router(notifications_router)
app.include_router(attachments_router)
app.include_router(escalations_router)
app.include_router(audit_router)
app.include_router(dashboard_router)
app.include_router(websocket_router)
app.include_router(incident_settings_router)


@app.get("/")
def root():
    return {"message": "Incident Management API is running"}
