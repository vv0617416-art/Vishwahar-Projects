
import httpx

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models.assignment import Assignment
from app.schemas.assignment import AssignmentCreate, AssignmentResponse


router = APIRouter(prefix="/assignments", tags=["Assignments"])
security = HTTPBearer()


# Validate user through Auth Service
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    try:
        response = httpx.get(
            f"{settings.AUTH_SERVICE_URL}/auth/me",
            headers={
                "Authorization": f"Bearer {credentials.credentials}"
            },
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is unavailable",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    user = response.json()

    if not user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive users cannot access assignments",
        )

    return user


# Get ticket details from Ticket Service
def get_ticket_details(ticket_id: int, token: str) -> dict:
    try:
        response = httpx.get(
            f"{settings.TICKET_SERVICE_URL}/tickets/{ticket_id}",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Ticket service is unavailable",
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve ticket details",
        )

    return response.json()


# Get active agents from Auth Service
def get_agents(token: str) -> list[dict]:
    try:
        response = httpx.get(
            f"{settings.AUTH_SERVICE_URL}/auth/agents",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is unavailable",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve agents",
        )

    return response.json()


# Get all tickets for workload calculation
def get_all_tickets(token: str) -> list[dict]:
    tickets = []
    page = 1
    page_size = 100

    while True:
        try:
            response = httpx.get(
                f"{settings.TICKET_SERVICE_URL}/tickets/",
                params={
                    "page": page,
                    "page_size": page_size,
                },
                headers={"Authorization": f"Bearer {token}"},
                timeout=10.0,
            )
        except httpx.RequestError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Ticket service is unavailable",
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Unable to retrieve tickets",
            )

        page_tickets = response.json()
        tickets.extend(page_tickets)

        if len(page_tickets) < page_size:
            break

        page += 1

    return tickets


# Send notification to the assigned agent
def send_assignment_notification(
    agent_id: int,
    ticket_id: int,
    token: str,
) -> bool:
    try:
        response = httpx.post(
            f"{settings.NOTIFICATION_SERVICE_URL}/notifications/",
            json={
                "user_id": agent_id,
                "ticket_id": ticket_id,
                "title": "New Ticket Assigned",
                "message": f"Ticket #{ticket_id} has been assigned to you.",
                "notification_type": "ticket_assigned",
            },
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=5.0,
        )

        return response.status_code == 201

    except httpx.RequestError:
        return False


# Automatically assign ticket to the agent with the lowest workload
@router.post(
    "/",
    response_model=AssignmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_assignment(
    assignment_data: AssignmentCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    current_user = get_current_user(credentials)

    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can assign tickets",
        )

    token = credentials.credentials
    ticket_id = assignment_data.ticket_id

    # Verify ticket exists and can be assigned
    ticket = get_ticket_details(ticket_id, token)

    if ticket.get("status") in ["resolved", "closed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resolved or closed tickets cannot be assigned",
        )

    # Prevent duplicate active assignments
    existing_assignment = (
        db.query(Assignment)
        .filter(
            Assignment.ticket_id == ticket_id,
            Assignment.status == "active",
        )
        .first()
    )

    if existing_assignment:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This ticket already has an active assignment",
        )

    agents = get_agents(token)

    if not agents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active agents are available",
        )

    # Count open and in-progress tickets for each agent
    all_tickets = get_all_tickets(token)
    active_statuses = {"open", "in_progress"}

    workload = {
        agent["id"]: sum(
            1
            for existing_ticket in all_tickets
            if existing_ticket.get("assigned_agent_id") == agent["id"]
            and existing_ticket.get("status") in active_statuses
        )
        for agent in agents
    }

    # Lowest workload first; lower agent ID breaks ties
    selected_agent = min(
        agents,
        key=lambda agent: (
            workload[agent["id"]],
            agent["id"],
        ),
    )

    agent_id = selected_agent["id"]

    # Update the ticket in Ticket Service
    try:
        response = httpx.patch(
            f"{settings.TICKET_SERVICE_URL}/tickets/{ticket_id}/assignment",
            json={"assigned_agent_id": agent_id},
            headers={"Authorization": f"Bearer {token}"},
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to update ticket assignment",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Ticket assignment update failed",
        )

    # Save assignment history
    new_assignment = Assignment(
        ticket_id=ticket_id,
        agent_id=agent_id,
        assigned_by=current_user["id"],
        status="active",
    )

    try:
        db.add(new_assignment)
        db.commit()
        db.refresh(new_assignment)

    except Exception:
        db.rollback()

        # Try to undo the ticket assignment if history saving fails
        try:
            httpx.patch(
                f"{settings.TICKET_SERVICE_URL}/tickets/{ticket_id}/assignment",
                json={"assigned_agent_id": None},
                headers={"Authorization": f"Bearer {token}"},
                timeout=5.0,
            )
        except httpx.RequestError:
            pass

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Assignment history could not be saved",
        )

    # Send notification after assignment has been saved
    notification_sent = send_assignment_notification(
        agent_id=agent_id,
        ticket_id=ticket_id,
        token=token,
    )

    # Assignment remains successful if notification delivery fails.
    # Check notification_sent when debugging delivery problems.
    return new_assignment


# Get assignment history for a ticket
@router.get(
    "/ticket/{ticket_id}",
    response_model=list[AssignmentResponse],
)
def get_assignment_history(
    ticket_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    current_user = get_current_user(credentials)
    token = credentials.credentials

    ticket = get_ticket_details(ticket_id, token)

    history = (
        db.query(Assignment)
        .filter(Assignment.ticket_id == ticket_id)
        .order_by(Assignment.assigned_at.desc())
        .all()
    )

    role = current_user.get("role")
    user_id = current_user.get("id")

    is_ticket_creator = ticket.get("creator_id") == user_id
    is_assigned_agent = ticket.get("assigned_agent_id") == user_id

    if (
        role != "admin"
        and not is_ticket_creator
        and not is_assigned_agent
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot view this assignment history",
        )

    return history
