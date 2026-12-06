
import os

import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

INVENTORY_URL = os.getenv(
    "INVENTORY_SERVICE_URL",
    "http://127.0.0.1:8002",
).rstrip("/")

INTERNAL_SERVICE_TOKEN = os.getenv("INTERNAL_SERVICE_TOKEN", "")


async def get_product(product_id: int, token: str) -> dict:
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                f"{INVENTORY_URL}/products/{product_id}",
                headers={"Authorization": f"Bearer {token}"},
            )

        if response.status_code == 404:
            raise HTTPException(404, f"Product {product_id} not found")
        if response.status_code >= 500:
            raise HTTPException(503, "Inventory service unavailable")

        response.raise_for_status()
        return response.json()

    except httpx.TimeoutException:
        raise HTTPException(504, "Inventory service timed out")
    except httpx.RequestError:
        raise HTTPException(503, "Cannot connect to inventory service")


async def change_stock(
    product_id: int,
    quantity_change: int,
    reason: str,
    token: str,
) -> dict:
    if not INTERNAL_SERVICE_TOKEN:
        raise HTTPException(
            503,
            "Internal service authentication is not configured",
        )

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.post(
                f"{INVENTORY_URL}/products/{product_id}/stock",
                headers={
                    "X-Internal-Service-Token": INTERNAL_SERVICE_TOKEN,
                },
                json={
                    "quantity_change": quantity_change,
                    "reason": reason,
                },
            )

        if response.status_code == 409:
            raise HTTPException(409, "Insufficient stock")
        if response.status_code == 404:
            raise HTTPException(404, f"Product {product_id} not found")
        if response.status_code == 403:
            raise HTTPException(403, "Internal service authorization failed")
        if response.status_code >= 500:
            raise HTTPException(503, "Inventory service unavailable")

        response.raise_for_status()
        return response.json()

    except httpx.TimeoutException:
        raise HTTPException(504, "Inventory service timed out")
    except httpx.RequestError:
        raise HTTPException(503, "Cannot connect to inventory service")
