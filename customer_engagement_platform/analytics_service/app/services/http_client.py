import httpx

from app.core.config import (
    CUSTOMER_SERVICE_URL,
    SALES_SERVICE_URL,
    ACTIVITY_SERVICE_URL,
    REQUEST_TIMEOUT,
)


async def fetch_service_data(
    service_url: str,
    endpoint: str,
    token: str,
):
    url = f"{service_url.rstrip('/')}/{endpoint.lstrip('/')}"

    headers = {
        "Authorization": f"Bearer {token}",
    }

    try:
        async with httpx.AsyncClient(
            timeout=REQUEST_TIMEOUT
        ) as client:
            response = await client.get(
                url,
                headers=headers,
            )

            response.raise_for_status()
            return response.json()

    except httpx.TimeoutException:
        raise RuntimeError(
            f"Request timed out while contacting {service_url}"
        )

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"Service returned HTTP {exc.response.status_code}: "
            f"{service_url}"
        )

    except httpx.RequestError as exc:
        raise RuntimeError(
            f"Could not connect to service: {service_url}"
        ) from exc


async def fetch_customers(token: str):
    return await fetch_service_data(
        CUSTOMER_SERVICE_URL,
        "/customers/",
        token,
    )


async def fetch_deals(token: str):
    return await fetch_service_data(
        SALES_SERVICE_URL,
        "/deals/",
        token,
    )


async def fetch_activities(token: str):
    return await fetch_service_data(
        ACTIVITY_SERVICE_URL,
        "/activities/",
        token,
    )