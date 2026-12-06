
from datetime import datetime, timezone

import httpx
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.email_service import send_email
from app.db.database import get_db
from app.models.ticket import Ticket
from app.schemas.ticket import (
    TicketCreate,
    TicketUpdate,
    TicketAssignmentUpdate,
    TicketResponse,
)

router = APIRouter(prefix="/tickets", tags=["Tickets"])
security = HTTPBearer()


# Validate JWT through Auth Service
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    token = credentials.credentials

    try:
        response = httpx.get(
            f"{settings.AUTH_SERVICE_URL}/auth/me",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5.0,
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service is unavailable",
        )

    if response.status_code == 401:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to validate user with authentication service",
        )

    user = response.json()

    if not user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive users cannot access tickets",
        )

    return user


# Send email without failing the ticket operation
def send_ticket_email(
    to_email: str | None,
    subject: str,
    body: str,
):
    if not to_email:
        print("Ticket creator email is unavailable.")
        return

    try:
        email_sent = send_email(
            to_email=to_email,
            subject=subject,
            body=body,
        )

        if not email_sent:
            print(f"Email delivery failed: {subject}")

    except Exception as exc:
        print(f"Email sending error: {exc}")


# Check ticket access according to user role
def check_ticket_access(ticket: Ticket, user: dict):
    role = user.get("role")
    user_id = user.get("id")

    if role == "admin":
        return

    if role == "customer" and ticket.creator_id == user_id:
        return

    if role == "agent" and ticket.assigned_agent_id == user_id:
        return

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to access this ticket",
    )


# 1. Create Ticket and Send Confirmation Email
@router.post(
    "/",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if user.get("role") != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can create tickets",
        )

    ticket = Ticket(
        title=ticket_data.title,
        description=ticket_data.description,
        category=ticket_data.category,
        priority=ticket_data.priority,
        status="open",
        creator_id=user["id"],
        creator_email=user.get("email"),
    )

    try:
        db.add(ticket)
        db.commit()
        db.refresh(ticket)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create ticket",
        )

    send_ticket_email(
        to_email=user.get("email"),
        subject=f"Support Ticket Created - #{ticket.id}",
        body=(
            f"Hello {user.get('name', 'Customer')},\n\n"
            "Your support ticket has been created successfully.\n\n"
            f"Ticket ID: {ticket.id}\n"
            f"Title: {ticket.title}\n"
            f"Category: {ticket.category}\n"
            f"Priority: {ticket.priority}\n"
            f"Status: {ticket.status}\n\n"
            "Our support team will review your request.\n\n"
            "Thank you,\nSupport Team"
        ),
    )

    return ticket


# 2. List Tickets
@router.get("/", response_model=list[TicketResponse])
def get_tickets(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    ticket_status: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    query = db.query(Ticket)

    role = user.get("role")
    user_id = user.get("id")

    if role == "customer":
        query = query.filter(Ticket.creator_id == user_id)
    elif role == "agent":
        query = query.filter(Ticket.assigned_agent_id == user_id)
    elif role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid user role",
        )

    if ticket_status:
        query = query.filter(Ticket.status == ticket_status)

    if priority:
        query = query.filter(Ticket.priority == priority)

    offset = (page - 1) * page_size

    return (
        query.order_by(Ticket.created_at.desc())
        .offset(offset)
        .limit(page_size)
        .all()
    )


# 3. Get Ticket Details
@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    check_ticket_access(ticket, user)
    return ticket


# 4. Update Ticket and Notify Customer When Status Changes
@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    role = user.get("role")

    if role == "admin":
        pass
    elif role == "agent" and ticket.assigned_agent_id == user.get("id"):
        pass
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only an admin or the assigned agent can update this ticket",
        )

    old_status = ticket.status
    updates = ticket_data.model_dump(exclude_unset=True)

    if (
        updates.get("status") == "resolved"
        and ticket.status != "resolved"
    ):
        ticket.resolved_at = datetime.now(timezone.utc).replace(
            tzinfo=None
        )
    elif (
        "status" in updates
        and updates["status"] != "resolved"
    ):
        ticket.resolved_at = None

    for field, value in updates.items():
        setattr(ticket, field, value)

    ticket.updated_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(ticket)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update ticket",
        )

    # Notify the ticket creator only when the status actually changes
    if "status" in updates and ticket.status != old_status:
        send_ticket_email(
            to_email=ticket.creator_email,
            subject=f"Ticket Status Updated - #{ticket.id}",
            body=(
                "Hello,\n\n"
                "Your support ticket status has been updated.\n\n"
                f"Ticket ID: {ticket.id}\n"
                f"Title: {ticket.title}\n"
                f"Previous Status: {old_status}\n"
                f"Current Status: {ticket.status}\n\n"
                "Please contact the support team if you need further assistance.\n\n"
                "Thank you,\nSupport Team"
            ),
        )

    return ticket


# 5. Assign or Unassign Ticket (Admin Only)
@router.patch(
    "/{ticket_id}/assignment",
    response_model=TicketResponse,
)
def update_ticket_assignment(
    ticket_id: int,
    assignment_data: TicketAssignmentUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    current_user = get_current_user(credentials)

    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can assign tickets",
        )

    ticket = db.query(Ticket).filter(
        Ticket.id == ticket_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    if ticket.status in ["resolved", "closed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resolved or closed tickets cannot be assigned",
        )

    ticket.assigned_agent_id = assignment_data.assigned_agent_id
    ticket.updated_at = datetime.utcnow()

    try:
        db.commit()
        db.refresh(ticket)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update ticket assignment",
        )

    return ticket
