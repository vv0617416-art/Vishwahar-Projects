import httpx

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi

from app.routes.gateway import router as gateway_router
from app.core.config import settings


app = FastAPI(
    title="Event Management - Complete API Gateway",
    description="Single Entry Point for All Microservices",
    version="1.0.0"
)


# CORS Middleware for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(gateway_router)


SERVICES = {
    "Auth Service": settings.AUTH_SERVICE_URL,
    "Event Service": settings.EVENT_SERVICE_URL,
    "Booking Service": settings.BOOKING_SERVICE_URL,
    "Payment Service": settings.PAYMENT_SERVICE_URL,
    "Notification Service": settings.NOTIFICATION_SERVICE_URL,
    "Analytics Service": settings.ANALYTICS_SERVICE_URL
}


def rename_refs(data, prefix):

    if isinstance(data, dict):

        for key, value in list(data.items()):

            if key == "$ref" and isinstance(value, str):

                if value.startswith("#/components/"):

                    parts = value.split("/")

                    if len(parts) == 4:
                        parts[3] = prefix + parts[3]
                        data[key] = "/".join(parts)

            else:
                rename_refs(value, prefix)

    elif isinstance(data, list):

        for item in data:
            rename_refs(item, prefix)


@app.on_event("startup")
async def load_all_service_apis():

    combined_paths = {}
    combined_schemas = {}

    combined_security = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        }
    }

    combined_responses = {}
    combined_parameters = {}
    combined_request_bodies = {}
    combined_headers = {}

    async with httpx.AsyncClient(timeout=15.0) as client:

        for service_name, service_url in SERVICES.items():

            response = await client.get(
                f"{service_url}/openapi.json"
            )

            response.raise_for_status()

            service_api = response.json()

            prefix = service_name.replace(" ", "")

            for path, methods in service_api.get("paths", {}).items():

                gateway_path = f"/{prefix.lower()}{path}"

                updated_methods = {}

                for method, operation in methods.items():

                    if method.lower() not in [
                        "get", "post", "put",
                        "patch", "delete", "options"
                    ]:

                        updated_methods[method] = operation
                        continue

                    operation = dict(operation)

                    operation["operationId"] = (
                        prefix + "_" + operation.get(
                            "operationId",
                            method + path.replace("/", "_")
                        )
                    )

                    operation["tags"] = [
                        service_name
                    ]

                    rename_refs(operation, prefix)

                    # Use one common Bearer Token
                    if operation.get("security"):

                        operation["security"] = [
                            {"BearerAuth": []}
                        ]

                    updated_methods[method] = operation

                combined_paths[gateway_path] = updated_methods

            components = service_api.get("components", {})

            for component_name, component_values in components.items():

                if component_name == "securitySchemes":
                    continue

                target = {
                    "schemas": combined_schemas,
                    "responses": combined_responses,
                    "parameters": combined_parameters,
                    "requestBodies": combined_request_bodies,
                    "headers": combined_headers
                }.get(component_name)

                if target is not None:

                    for name, value in component_values.items():

                        value = (
                            dict(value)
                            if isinstance(value, dict)
                            else value
                        )

                        if isinstance(value, (dict, list)):
                            rename_refs(value, prefix)

                        target[prefix + name] = value

    app.openapi_schema = {
        "openapi": "3.1.0",

        "info": {
            "title": "Event Management - Complete API Gateway",
            "version": "1.0.0",
            "description": "All six microservices in one API Gateway"
        },

        "servers": [
            {"url": "http://127.0.0.1:8007"}
        ],

        "paths": combined_paths,

        "components": {
            "schemas": combined_schemas,
            "securitySchemes": combined_security,
            "responses": combined_responses,
            "parameters": combined_parameters,
            "requestBodies": combined_request_bodies,
            "headers": combined_headers
        }
    }


@app.get("/")
def home():

    return {
        "message": "Complete Event Management API Gateway",
        "port": 8007,
        "services": list(SERVICES.keys())
    }


def custom_openapi():

    if app.openapi_schema:
        return app.openapi_schema

    return get_openapi(
        title=app.title,
        version=app.version,
        routes=app.routes
    )


app.openapi = custom_openapi