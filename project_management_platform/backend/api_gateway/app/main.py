
import httpx

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import JSONResponse

from app.core.config import (
    AUTH_SERVICE_URL,
    PROJECT_SERVICE_URL,
    TASK_SERVICE_URL,
    COLLABORATION_SERVICE_URL,
    NOTIFICATION_SERVICE_URL,
    ANALYTICS_SERVICE_URL,
)

from app.routes.proxy import router as proxy_router


app = FastAPI(
    title="Project Management - Complete API Gateway",
    description="Single Swagger Documentation for All Microservices",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)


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


MICROSERVICES = {
    "authservice": {
        "name": "Auth & Organization Service",
        "url": AUTH_SERVICE_URL,
    },
    "projectservice": {
        "name": "Project Management Service",
        "url": PROJECT_SERVICE_URL,
    },
    "taskservice": {
        "name": "Task Management Service",
        "url": TASK_SERVICE_URL,
    },
    "collaborationservice": {
        "name": "Collaboration Service",
        "url": COLLABORATION_SERVICE_URL,
    },
    "notificationservice": {
        "name": "Notification Service",
        "url": NOTIFICATION_SERVICE_URL,
    },
    "analyticsservice": {
        "name": "Analytics Service",
        "url": ANALYTICS_SERVICE_URL,
    },
}


def update_references(data, service_prefix):
    """
    Rename schema references and operation IDs.
    Convert all service authentication schemes
    into one common GatewayBearer scheme.
    """

    if isinstance(data, dict):

        for key, value in list(data.items()):

            
            if key == "$ref" and isinstance(value, str):

                parts = value.split("/")

                if (
                    len(parts) >= 4
                    and parts[1] == "components"
                    and parts[2] != "securitySchemes"
                ):
                    parts[3] = (
                        f"{service_prefix}_{parts[3]}"
                    )

                    data[key] = "/".join(parts)

            
            elif key == "operationId" and isinstance(value, str):

                data[key] = (
                    f"{service_prefix}_{value}"
                )

            # Rename tags
            elif key == "tags" and isinstance(value, list):

                data[key] = [
                    f"{service_prefix}_{tag}"
                    for tag in value
                ]

            
            elif key == "security" and isinstance(value, list):

                updated_security = []

                for security_item in value:

                    scopes = []

                    for scheme_scopes in security_item.values():
                        scopes.extend(scheme_scopes)

                    updated_security.append({
                        "GatewayBearer": scopes
                    })

                data[key] = updated_security

            else:
                update_references(value, service_prefix)

    elif isinstance(data, list):

        for item in data:
            update_references(item, service_prefix)


@app.get("/openapi.json", include_in_schema=False)
async def combined_openapi():

    combined_paths = {}
    combined_components = {}
    combined_tags = []

    async with httpx.AsyncClient(timeout=20.0) as client:

        for prefix, service in MICROSERVICES.items():

            service_url = service["url"]
            service_name = service["name"]

            try:

                response = await client.get(
                    f"{service_url}/openapi.json"
                )

                response.raise_for_status()

                service_schema = response.json()

            except httpx.HTTPError:

                raise HTTPException(
                    status_code=503,
                    detail=(
                        f"{service_name} is unavailable. "
                        "Please start all six microservices."
                    ),
                )

            # Merge all service endpoints
            for path, path_data in service_schema.get(
                "paths", {}
            ).items():

                update_references(path_data, prefix)

                new_path = f"/{prefix}{path}"

                combined_paths[new_path] = path_data

            
            components = service_schema.get(
                "components", {}
            )

            for section, section_data in components.items():

                
                if section == "securitySchemes":
                    continue

                if section not in combined_components:
                    combined_components[section] = {}

                for component_name, component_data in (
                    section_data.items()
                ):

                    new_component_name = (
                        f"{prefix}_{component_name}"
                    )

                    update_references(
                        component_data,
                        prefix,
                    )

                    combined_components[section][
                        new_component_name
                    ] = component_data

            
            for tag in service_schema.get("tags", []):

                new_tag = tag.copy()

                new_tag["name"] = (
                    f"{prefix}_{tag['name']}"
                )

                combined_tags.append(new_tag)

    
    combined_components["securitySchemes"] = {
        "GatewayBearer": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
            "description": "Enter your JWT access token",
        }
    }

    return JSONResponse(
        content={
            "openapi": "3.1.0",
            "info": {
                "title": "Project Management - Complete API Gateway",
                "description": (
                    "All endpoints from Auth, Project, Task, "
                    "Collaboration, Notification and Analytics "
                    "microservices in one Swagger documentation "
                    "with one common JWT authentication."
                ),
                "version": "1.0.0",
            },
            "paths": combined_paths,
            "components": combined_components,
            "tags": combined_tags,
        }
    )


@app.get("/docs", include_in_schema=False)
async def swagger_documentation():

    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="Project Management - Complete API Gateway",
    )



app.include_router(proxy_router)


@app.get("/")
def root():

    return {
        "message": "Project Management API Gateway is running",
        "services": [
            service["name"]
            for service in MICROSERVICES.values()
        ],
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "API Gateway",
    }
