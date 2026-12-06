
import copy
import httpx

from fastapi import HTTPException
from app.core.config import settings


SERVICES = {
    "authservice": {
        "url": settings.AUTH_SERVICE_URL,
        "prefix": "/authservice",
        "name": "Authentication"
    },
    "doctorservice": {
        "url": settings.DOCTOR_SERVICE_URL,
        "prefix": "/doctorservice",
        "name": "Doctor Management"
    },
    "appointmentservice": {
        "url": settings.APPOINTMENT_SERVICE_URL,
        "prefix": "/appointmentservice",
        "name": "Appointment Management"
    },
    "recordservice": {
        "url": settings.PATIENT_RECORDS_SERVICE_URL,
        "prefix": "/recordservice",
        "name": "Patient Records"
    },
    "notificationservice": {
        "url": settings.NOTIFICATION_SERVICE_URL,
        "prefix": "/notificationservice",
        "name": "Notifications"
    },
    "analyticsservice": {
        "url": settings.ANALYTICS_SERVICE_URL,
        "prefix": "/analyticsservice",
        "name": "Analytics"
    }
}


def rename_refs(data, service_name):
    if isinstance(data, dict):
        result = {}

        for key, value in data.items():
            if key == "$ref" and isinstance(value, str):
                if value.startswith("#/components/"):
                    parts = value.split("/")

                    if len(parts) >= 4:
                        parts[3] = f"{service_name}_{parts[3]}"

                    result[key] = "/".join(parts)
                else:
                    result[key] = value
            else:
                result[key] = rename_refs(value, service_name)

        return result

    if isinstance(data, list):
        return [
            rename_refs(item, service_name)
            for item in data
        ]

    return data


async def build_merged_openapi():

    merged = {
        "openapi": "3.1.0",
        "info": {
            "title": "Healthcare API Gateway",
            "version": "1.0.0",
            "description": (
                "Single Entry Point for All Six "
                "Healthcare Microservices"
            )
        },
        "servers": [
            {
                "url": "http://127.0.0.1:8007"
            }
        ],
        "paths": {},
        "components": {
            "schemas": {},
            "securitySchemes": {
                "BearerAuth": {
                    "type": "http",
                    "scheme": "bearer",
                    "bearerFormat": "JWT"
                }
            }
        }
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            for service_key, service in SERVICES.items():

                response = await client.get(
                    f"{service['url']}/openapi.json"
                )

                response.raise_for_status()

                service_schema = response.json()

                service_prefix = service_key.replace(
                    "service", ""
                )

                paths = service_schema.get("paths", {})

                for path, path_item in paths.items():

                    gateway_path = (
                        service["prefix"] + path
                    )

                    updated_path = rename_refs(
                        copy.deepcopy(path_item),
                        service_prefix
                    )

                    for method, operation in updated_path.items():

                        if not isinstance(operation, dict):
                            continue

                        operation["tags"] = [
                            service["name"]
                        ]

                        security = operation.get("security")

                        if security:
                            operation["security"] = [
                                {
                                    "BearerAuth": []
                                    for scheme in requirement
                                }
                                for requirement in security
                            ]

                    merged["paths"][gateway_path] = updated_path

                components = service_schema.get(
                    "components", {}
                )

                for component_type, component_items in components.items():

                    if component_type == "securitySchemes":
                        continue

                    if component_type not in merged["components"]:
                        merged["components"][component_type] = {}

                    for component_name, component_value in component_items.items():

                        new_name = (
                            f"{service_prefix}_{component_name}"
                        )

                        merged["components"][component_type][new_name] = (
                            rename_refs(
                                copy.deepcopy(component_value),
                                service_prefix
                            )
                        )

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to connect to microservice: {str(exc)}"
        )

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                "Unable to retrieve service OpenAPI schema. "
                f"Status: {exc.response.status_code}"
            )
        )

    return merged
