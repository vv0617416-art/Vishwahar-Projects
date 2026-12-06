from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.organizations import router as organizations_router
from app.routes.apis import router as apis_router
from app.routes.api_versions import router as api_versions_router
from app.routes.api_endpoints import router as api_endpoints_router
from app.routes.api_plans import router as api_plans_router
from app.routes.subscriptions import router as subscriptions_router
from app.routes.api_keys import router as api_keys_router
from app.routes.gateway import router as gateway_router
from app.routes.analytics import router as analytics_router
from app.routes.webhooks import router as webhooks_router
from app.routes.admin import router as admin_router
from app.routes.payments import router as payments_router
from app.routes.audit_logs import router as audit_logs_router

app = FastAPI(
    title="API Marketplace & Developer Platform",
    description="API Marketplace and Developer Platform",
    version="1.0.0",
)


# ============================================================
# CORS Middleware
# ============================================================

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


# ============================================================
# Routers
# ============================================================

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(organizations_router)
app.include_router(apis_router)
app.include_router(api_versions_router)
app.include_router(api_endpoints_router)
app.include_router(api_plans_router)
app.include_router(subscriptions_router)
app.include_router(api_keys_router)
app.include_router(gateway_router)
app.include_router(analytics_router)
app.include_router(payments_router)
app.include_router(webhooks_router)
app.include_router(admin_router)
app.include_router(audit_logs_router)

# ============================================================
# Root
# ============================================================

@app.get("/")
def root():
    return {
        "message": "API Marketplace Backend is running"
    }


# ============================================================
# Health Check
# ============================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }