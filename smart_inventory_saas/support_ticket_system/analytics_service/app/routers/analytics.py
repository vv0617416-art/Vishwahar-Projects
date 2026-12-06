
from collections import Counter

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

router = APIRouter(prefix="/analytics", tags=["Analytics"])
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    headers = {
        "Authorization": f"Bearer {credentials.credentials}"
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{settings.AUTH_SERVICE_URL}/auth/me",
                headers=headers,
            )
    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Auth service is unavailable",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )

    return response.json()


async def get_all_tickets(token: str):
    headers = {"Authorization": f"Bearer {token}"}
    tickets = []
    skip = 0
    limit = 100

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            while True:
                response = await client.get(
                    f"{settings.TICKET_SERVICE_URL}/tickets/",
                    headers=headers,
                    params={"skip": skip, "limit": limit},
                )

                if response.status_code != 200:
                    raise HTTPException(
                        status_code=response.status_code,
                        detail="Unable to fetch tickets from Ticket Service",
                    )

                data = response.json()

                if isinstance(data, list):
                    page = data
                elif isinstance(data, dict):
                    page = data.get("items", data.get("tickets", []))
                else:
                    raise HTTPException(
                        status_code=502,
                        detail="Unexpected Ticket Service response",
                    )

                if not page:
                    break

                tickets.extend(page)

                if len(page) < limit:
                    break

                skip += limit

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Ticket service is unavailable",
        )

    return tickets


def require_admin(user: dict):
    if user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can access analytics",
        )


def build_statistics(tickets: list):
    return {
        "total_tickets": len(tickets),
        "status_breakdown": dict(
            Counter(ticket.get("status", "unknown") for ticket in tickets)
        ),
        "priority_breakdown": dict(
            Counter(ticket.get("priority", "unknown") for ticket in tickets)
        ),
        "category_breakdown": dict(
            Counter(ticket.get("category", "uncategorized") for ticket in tickets)
        ),
    }


@router.get("/overview")
async def get_overview(
    user: dict = Depends(get_current_user),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    require_admin(user)

    tickets = await get_all_tickets(credentials.credentials)

    statistics = build_statistics(tickets)

    assigned_count = sum(
        1 for ticket in tickets
        if ticket.get("assigned_agent_id") is not None
    )

    unassigned_count = len(tickets) - assigned_count

    return {
        **statistics,
        "assigned_tickets": assigned_count,
        "unassigned_tickets": unassigned_count,
    }


@router.get("/tickets")
async def get_ticket_analytics(
    status: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    user: dict = Depends(get_current_user),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    require_admin(user)

    tickets = await get_all_tickets(credentials.credentials)

    if status:
        tickets = [
            ticket for ticket in tickets
            if ticket.get("status") == status
        ]

    if priority:
        tickets = [
            ticket for ticket in tickets
            if ticket.get("priority") == priority
        ]

    return build_statistics(tickets)


@router.get("/agent-workload")
async def get_agent_workload(
    user: dict = Depends(get_current_user),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    require_admin(user)

    tickets = await get_all_tickets(credentials.credentials)
    workload = {}

    for ticket in tickets:
        agent_id = ticket.get("assigned_agent_id")

        if agent_id is None:
            continue

        agent_key = str(agent_id)

        if agent_key not in workload:
            workload[agent_key] = {
                "agent_id": agent_id,
                "total_assigned": 0,
                "open": 0,
                "in_progress": 0,
                "resolved": 0,
                "closed": 0,
            }

        workload[agent_key]["total_assigned"] += 1
        ticket_status = ticket.get("status")

        if ticket_status in workload[agent_key]:
            workload[agent_key][ticket_status] += 1

    return {
        "total_agents_with_tickets": len(workload),
        "agent_workload": list(workload.values()),
    }
