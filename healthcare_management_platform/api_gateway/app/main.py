
import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html

from app.core.config import settings
from app.core.proxy import router as proxy_router
from app.core.openapi import build_merged_openapi


# Logging Configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

logger = logging.getLogger("Healthcare_API_Gateway")


# FastAPI Application
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Healthcare Management Platform - "
        "Single Entry Point for All Six Microservices"
    ),
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None
)


# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Request Logging Middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):

    start_time = time.time()

    logger.info(
        f"Incoming Request: {request.method} {request.url.path}"
    )

    response = await call_next(request)

    process_time = time.time() - start_time

    logger.info(
        f"Completed Request: {request.method} "
        f"{request.url.path} | "
        f"Status: {response.status_code} | "
        f"Time: {process_time:.4f}s"
    )

    return response


# Include Microservice Proxy Router
app.include_router(proxy_router)


# Custom Swagger Documentation
@app.get("/docs", include_in_schema=False)
async def custom_docs():

    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title=f"{settings.APP_NAME} - Swagger UI"
    )


# Merged OpenAPI Schema
@app.get("/openapi.json", include_in_schema=False)
async def custom_openapi():

    return await build_merged_openapi()


# Gateway Root Endpoint
@app.get("/", tags=["Gateway"])
def root():

    return {
        "message": "Healthcare API Gateway Running",
        "service": "API Gateway",
        "status": "Active"
    }


# Gateway Health Check
@app.get("/health", tags=["Gateway"])
def health_check():

    return {
        "status": "healthy",
        "service": "Healthcare API Gateway"
    }
