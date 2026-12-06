
from typing import Any

import httpx


async def send_webhook(
    url: str,
    payload: dict[str, Any],
    method: str = "POST",
) -> dict[str, Any]:
    allowed_methods = {"POST", "PUT", "PATCH"}

    method = method.upper()

    if method not in allowed_methods:
        raise ValueError(
            "Webhook method must be POST, PUT, or PATCH"
        )

    if not url.startswith("https://"):
        raise ValueError("Webhook URL must use HTTPS")

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.request(
            method=method,
            url=url,
            json=payload,
        )

        # Raise an error if the external API returns 4xx or 5xx
        response.raise_for_status()

        # Read the external API response
        try:
            response_body = response.json()
        except ValueError:
            response_body = response.text

        return {
            "status": "SUCCESS",
            "message": "Webhook sent successfully",
            "http_status": response.status_code,
            "response_body": response_body,
        }
