
import httpx

from fastapi import Request, HTTPException
from fastapi.responses import Response


async def forward_request(
    request: Request,
    service_url: str,
    path: str
):
    target_url = (
        f"{service_url.rstrip('/')}/{path.lstrip('/')}"
    )

    headers = dict(request.headers)

    excluded_headers = {
        "host",
        "content-length",
        "connection",
        "keep-alive",
        "transfer-encoding",
        "te",
        "trailer",
        "upgrade",
        "proxy-authorization",
        "proxy-authenticate"
    }

    connection_header = headers.get("connection", "")

    for header in connection_header.split(","):
        if header.strip():
            excluded_headers.add(header.strip().lower())

    headers = {
        key: value
        for key, value in headers.items()
        if key.lower() not in excluded_headers
    }

    body = await request.body()

    try:
        async with httpx.AsyncClient(
            timeout=30.0,
            follow_redirects=True
        ) as client:

            response = await client.request(
                method=request.method,
                url=target_url,
                params=request.query_params,
                content=body,
                headers=headers
            )

        response_excluded_headers = {
            "content-encoding",
            "content-length",
            "transfer-encoding",
            "connection",
            "keep-alive"
        }

        response_headers = {
            key: value
            for key, value in response.headers.items()
            if key.lower() not in response_excluded_headers
        }

        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=response_headers
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Microservice request timed out"
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Unable to connect to microservice"
        )
