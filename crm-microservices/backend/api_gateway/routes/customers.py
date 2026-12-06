
import httpx

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from core.config import CUSTOMER_SERVICE_URL
from schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
)

router = APIRouter(prefix="/customers", tags=["Customers"])
bearer_scheme = HTTPBearer(auto_error=False)


async def forward_customer_request(
    method: str,
    path: str,
    credentials: HTTPAuthorizationCredentials,
    json_data: dict | None = None,
):
    headers = {
        "Authorization": (
            f"{credentials.scheme} {credentials.credentials}"
        )
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.request(
                method=method,
                url=f"{CUSTOMER_SERVICE_URL.rstrip('/')}{path}",
                headers=headers,
                json=json_data,
            )

        if response.status_code >= 400:
            raise HTTPException(
                status_code=response.status_code,
                detail=response.json(),
            )

        if not response.content:
            return {"message": "Operation successful"}

        return response.json()

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Customer service is unavailable",
        ) from exc


def require_token(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Bearer token is required",
        )
    return credentials


@router.post("/", response_model=CustomerResponse)
async def create_customer(
    data: CustomerCreate,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_customer_request(
        "POST",
        "/customers/",
        credentials,
        data.model_dump(mode="json"),
    )


@router.get("/")
async def list_customers(
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_customer_request(
        "GET",
        "/customers/",
        credentials,
    )


@router.get("/{customer_id}")
async def get_customer(
    customer_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_customer_request(
        "GET",
        f"/customers/{customer_id}",
        credentials,
    )


@router.put("/{customer_id}")
async def update_customer(
    customer_id: int,
    data: CustomerUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_customer_request(
        "PUT",
        f"/customers/{customer_id}",
        credentials,
        data.model_dump(mode="json", exclude_unset=True),
    )


@router.delete("/{customer_id}")
async def delete_customer(
    customer_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_customer_request(
        "DELETE",
        f"/customers/{customer_id}",
        credentials,
    )
