
from contextlib import asynccontextmanager
import time
import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

import app.models

from app.core.config import settings

from app.routers.auth import router as auth_router
from app.routers.workflows import router as workflows_router
from app.routers.triggers import router as triggers_router
from app.routers.conditions import router as conditions_router
from app.routers.actions import router as actions_router
from app.routers.executions import router as executions_router
from app.routers.webhooks import router as webhooks_router
from app.routers.dashboard import router as dashboard_router
from app.routers.admin_users import router as admin_users_router

from app.services.scheduler_service import (
    start_scheduler,
    stop_scheduler,
)


# --------------------------------------------------
# Logging Configuration
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# --------------------------------------------------
# Application Lifespan
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Workflow Automation SaaS API")

    start_scheduler()

    try:
        yield
    finally:
        stop_scheduler()
        logger.info("Workflow Automation SaaS API stopped")


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title=settings.APP_NAME,
    description="Workflow Automation and Monitoring SaaS API",
    version="1.0.0",
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS Middleware
# --------------------------------------------------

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


# --------------------------------------------------
# Request Processing Middleware
# --------------------------------------------------

@app.middleware("http")
async def request_logging_middleware(
    request: Request,
    call_next,
):
    start_time = time.perf_counter()

    try:
        response = await call_next(request)

        duration = time.perf_counter() - start_time

        logger.info(
            "%s %s - Status: %s - Duration: %.4fs",
            request.method,
            request.url.path,
            response.status_code,
            duration,
        )

        response.headers["X-Process-Time"] = f"{duration:.4f}"

        return response

    except Exception:
        duration = time.perf_counter() - start_time

        logger.exception(
            "Request failed: %s %s after %.4fs",
            request.method,
            request.url.path,
            duration,
        )

        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"},
        )


# --------------------------------------------------
# Register API Routers
# --------------------------------------------------

app.include_router(auth_router)
app.include_router(workflows_router)
app.include_router(triggers_router)
app.include_router(conditions_router)
app.include_router(actions_router)
app.include_router(executions_router)
app.include_router(webhooks_router)
app.include_router(dashboard_router)
app.include_router(admin_users_router)


# --------------------------------------------------
# Root Endpoint
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Workflow Automation SaaS API is running"
    }


# --------------------------------------------------
# Health Check Endpoint
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
