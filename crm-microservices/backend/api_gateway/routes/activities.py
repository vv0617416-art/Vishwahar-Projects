
import httpx

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from core.config import ACTIVITY_SERVICE_URL
from schemas.activity import ActivityCreate, ActivityUpdate

router = APIRouter(prefix="/activities", tags=["Activities"])
bearer_scheme = HTTPBearer(auto_error=False)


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


async def forward_activity_request(
    method: str,
    path: str,
    credentials: HTTPAuthorizationCredentials,
    json_data: dict | None = None,
    params: dict | None = None,
):
    headers = {
        "Authorization": (
            f"{credentials.scheme} {credentials.credentials}"
        )
    }

    try:
        async with httpx.AsyncClient(
            timeout=15.0,
            follow_redirects=True,
        ) as client:
            response = await client.request(
                method=method,
                url=f"{ACTIVITY_SERVICE_URL.rstrip('/')}{path}",
                headers=headers,
                json=json_data,
                params=params,
            )

        if response.status_code >= 400:
            try:
                detail = response.json()
            except ValueError:
                detail = response.text or "Activity service request failed"

            raise HTTPException(
                status_code=response.status_code,
                detail=detail,
            )

        if not response.content:
            return {"message": "Operation successful"}

        return response.json()

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=503,
            detail="Activity service is unavailable",
        ) from exc


@router.post("/")
async def create_activity(
    data: ActivityCreate,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_activity_request(
        "POST",
        "/activities/",
        credentials,
        json_data=data.model_dump(mode="json"),
    )


@router.get("/")
async def list_activities(
    customer_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_activity_request(
        "GET",
        "/activities/",
        credentials,
        params={"customer_id": customer_id},
    )


@router.put("/{activity_id}")
async def update_activity(
    activity_id: int,
    data: ActivityUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_activity_request(
        "PUT",
        f"/activities/{activity_id}",
        credentials,
        json_data=data.model_dump(
            mode="json",
            exclude_unset=True,
        ),
    )


@router.delete("/{activity_id}")
async def delete_activity(
    activity_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(require_token),
):
    return await forward_activity_request(
        "DELETE",
        f"/activities/{activity_id}",
        credentials,
    )
