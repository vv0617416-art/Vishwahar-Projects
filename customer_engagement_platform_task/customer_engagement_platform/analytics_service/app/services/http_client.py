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
    params: dict | None = None,
):
    url = f"{service_url.rstrip('/')}/{endpoint.lstrip('/')}"
    headers = {"Authorization": f"Bearer {token}"}
    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            response = await client.get(url, headers=headers, params=params)
            response.raise_for_status()
            return response.json()
    except httpx.TimeoutException as exc:
        raise RuntimeError(f"Request timed out while contacting {service_url}") from exc
    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"Service returned HTTP {exc.response.status_code}: {service_url}"
        ) from exc
    except httpx.RequestError as exc:
        raise RuntimeError(f"Could not connect to service: {service_url}") from exc


async def fetch_all_service_items(service_url: str, endpoint: str, token: str):
    """Fetch every page so dashboard totals and breakdowns are not limited to 10 rows."""
    first = await fetch_service_data(
        service_url, endpoint, token, params={"page": 1, "page_size": 100}
    )
    if isinstance(first, list):
        return first
    if not isinstance(first, dict):
        return []

    items = first.get("items", first.get("data", []))
    if not isinstance(items, list):
        return []
    all_items = list(items)
    total_pages = int(first.get("total_pages", 1) or 1)
    for page in range(2, total_pages + 1):
        result = await fetch_service_data(
            service_url,
            endpoint,
            token,
            params={"page": page, "page_size": 100},
        )
        page_items = result.get("items", result.get("data", [])) if isinstance(result, dict) else result
        if isinstance(page_items, list):
            all_items.extend(page_items)
    return all_items


async def fetch_customers(token: str):
    return await fetch_all_service_items(CUSTOMER_SERVICE_URL, "/customers/", token)


async def fetch_deals(token: str):
    return await fetch_all_service_items(SALES_SERVICE_URL, "/deals/", token)


async def fetch_activities(token: str):
    return await fetch_all_service_items(ACTIVITY_SERVICE_URL, "/activities/", token)
