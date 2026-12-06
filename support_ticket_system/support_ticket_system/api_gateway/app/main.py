
import copy

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi

from app.core.config import settings
from app.routers.gateway import router as gateway_router


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        "Central API Gateway for all five Support Ticket "
        "microservices. Use the Authorize button to provide "
        "your JWT bearer token for protected endpoints."
    ),
    version="1.0.0",
)


# CORS Middleware: allow the React Vite frontend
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


# Register API Gateway router
app.include_router(gateway_router)


SERVICE_CONFIG = [
    {
        "name": "Authentication & User Management",
        "url": settings.AUTH_SERVICE_URL,
        "prefix": "/auth",
        "tag": "1. Authentication & User Management",
    },
    {
        "name": "Support Ticket Management",
        "url": settings.TICKET_SERVICE_URL,
        "prefix": "/tickets",
        "tag": "2. Support Ticket Management",
    },
    {
        "name": "Support Ticket Assignment",
        "url": settings.ASSIGNMENT_SERVICE_URL,
        "prefix": "/assignments",
        "tag": "3. Support Ticket Assignment",
    },
    {
        "name": "Ticket Notifications",
        "url": settings.NOTIFICATION_SERVICE_URL,
        "prefix": "/notifications",
        "tag": "4. Ticket Notifications",
    },
    {
        "name": "Ticket Analytics",
        "url": settings.ANALYTICS_SERVICE_URL,
        "prefix": "/analytics",
        "tag": "5. Ticket Analytics",
    },
]


# Cache the five services' OpenAPI documents
service_openapi_documents = {}


@app.on_event("startup")
async def load_service_openapi_documents():
    async with httpx.AsyncClient(timeout=10.0) as client:
        for service in SERVICE_CONFIG:
            try:
                response = await client.get(
                    f"{service['url'].rstrip('/')}/openapi.json"
                )
                response.raise_for_status()

                service_openapi_documents[service["name"]] = (
                    response.json()
                )

                print(f"Loaded OpenAPI: {service['name']}")

            except (httpx.HTTPError, ValueError) as exc:
                print(
                    f"Warning: Could not load OpenAPI for "
                    f"{service['name']}: {exc}"
                )


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    schema = get_openapi(
        title=settings.PROJECT_NAME,
        version="1.0.0",
        description=app.description,
        routes=app.routes,
    )

    # Keep only Gateway health endpoints from generated routes
    schema["paths"] = {
        path: details
        for path, details in schema.get("paths", {}).items()
        if path in {"/", "/health"}
    }

    components = schema.setdefault("components", {})
    schemas = components.setdefault("schemas", {})
    security_schemes = components.setdefault(
        "securitySchemes", {}
    )

    # Shared JWT Bearer authentication scheme
    security_schemes["HTTPBearer"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
    }

    for service in SERVICE_CONFIG:
        document = service_openapi_documents.get(service["name"])

        if not document:
            continue

        source_schemas = (
            document.get("components", {}).get("schemas", {})
        )

        # Merge schemas from each microservice
        for name, model_schema in source_schemas.items():
            schemas.setdefault(
                name,
                copy.deepcopy(model_schema),
            )

        # Merge service endpoints
        for path, path_item in document.get("paths", {}).items():
            if not path.startswith(service["prefix"] + "/"):
                continue

            merged_path_item = copy.deepcopy(path_item)

            for method, operation in merged_path_item.items():
                if not isinstance(operation, dict):
                    continue

                operation["tags"] = [service["tag"]]

                # Keep operation IDs unique
                old_id = operation.get("operationId")

                if old_id:
                    operation["operationId"] = (
                        f"{service['name'].split()[0].lower()}_"
                        f"{old_id}"
                    )

            schema["paths"][path] = merged_path_item

    schema["tags"] = [
        {
            "name": service["tag"],
            "description": (
                f"Endpoints provided by {service['name']}."
            ),
        }
        for service in SERVICE_CONFIG
    ]

    app.openapi_schema = schema
    return app.openapi_schema


app.openapi = custom_openapi


# Gateway root endpoint
@app.get("/", tags=["Gateway Health"])
async def root():
    return {
        "message": "Support Ticket API Gateway is running",
        "port": 8006,
        "services": [
            service["name"]
            for service in SERVICE_CONFIG
        ],
    }


# Gateway health endpoint
@app.get("/health", tags=["Gateway Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "api_gateway",
    }
