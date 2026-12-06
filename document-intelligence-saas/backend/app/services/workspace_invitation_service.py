
import hashlib
import logging
import secrets
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.models.workspace_invitation import WorkspaceInvitation
from app.services.email_service import send_email
from app.services.notification_service import create_notification

logger = logging.getLogger(__name__)


def create_workspace_invitation(
    db: Session,
    workspace_id: int,
    invited_by: User,
    email: str,
    role: str = "member",
) -> WorkspaceInvitation:
    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    if invited_by.role != "admin" and workspace.owner_id != invited_by.id:
        raise PermissionError(
            "Only the workspace owner or system admin can invite members"
        )

    if role != "member":
        raise ValueError("Invitations can only assign the member role")

    email = email.lower().strip()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        existing_membership = (
            db.query(WorkspaceMember)
            .filter(
                WorkspaceMember.workspace_id == workspace_id,
                WorkspaceMember.user_id == existing_user.id,
            )
            .first()
        )

        if existing_membership:
            raise ValueError("User is already a workspace member")

    now = datetime.utcnow()

    pending_invitation = (
        db.query(WorkspaceInvitation)
        .filter(
            WorkspaceInvitation.workspace_id == workspace_id,
            WorkspaceInvitation.email == email,
            WorkspaceInvitation.accepted_at.is_(None),
            WorkspaceInvitation.expires_at > now,
        )
        .first()
    )

    if pending_invitation:
        raise ValueError(
            "An active invitation already exists for this email"
        )

    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(
        raw_token.encode("utf-8")
    ).hexdigest()

    invitation = WorkspaceInvitation(
        workspace_id=workspace_id,
        email=email,
        role=role,
        token_hash=token_hash,
        invited_by=invited_by.id,
        expires_at=now + timedelta(days=3),
    )

    db.add(invitation)
    db.commit()
    db.refresh(invitation)

    email_body = (
        f"You have been invited to join the workspace "
        f"'{workspace.name}'.\n\n"
        f"Invited role: {role}\n"
        f"Invitation expires in 3 days.\n\n"
        f"To accept, sign in using the invited email account and "
        f"submit the following token to the workspace invitation "
        f"acceptance API:\n\n"
        f"{raw_token}\n\n"
        f"API documentation: http://127.0.0.1:8000/docs\n"
        f"Endpoint: POST /workspaces/invitations/accept\n"
        f"Request body: {{\"token\": \"YOUR_INVITATION_TOKEN\"}}\n"
    )

    try:
        email_sent = send_email(
            to_email=email,
            subject=f"Workspace invitation: {workspace.name}",
            body=email_body,
        )
    except Exception:
        email_sent = False
        logger.exception("Workspace invitation email failed")

    if not email_sent:
        db.delete(invitation)
        db.commit()
        raise RuntimeError(
            "Invitation email could not be sent. Check SMTP configuration."
        )

    if existing_user:
        try:
            create_notification(
                db=db,
                user_id=existing_user.id,
                workspace_id=workspace_id,
                title="Workspace invitation",
                message=f"You have been invited to join '{workspace.name}'.",
                notification_type="WORKSPACE_INVITATION",
            )
        except Exception:
            logger.exception(
                "Could not create in-app invitation notification"
            )

    return invitation


def accept_workspace_invitation(
    db: Session,
    token: str,
    current_user: User,
) -> WorkspaceMember:
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    invitation = (
        db.query(WorkspaceInvitation)
        .filter(WorkspaceInvitation.token_hash == token_hash)
        .first()
    )

    if invitation is None:
        raise LookupError("Invitation not found or token is invalid")

    if invitation.accepted_at is not None:
        raise ValueError("Invitation has already been accepted")

    if invitation.expires_at <= datetime.utcnow():
        raise ValueError("Invitation has expired")

    if current_user.email.lower() != invitation.email.lower():
        raise PermissionError(
            "Sign in using the email address that received the invitation"
        )

    existing_membership = (
        db.query(WorkspaceMember)
        .filter(
            WorkspaceMember.workspace_id == invitation.workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
        .first()
    )

    if existing_membership:
        raise ValueError("User is already a workspace member")

    membership = WorkspaceMember(
        workspace_id=invitation.workspace_id,
        user_id=current_user.id,
        role=invitation.role,
    )

    try:
        invitation.accepted_at = datetime.utcnow()
        db.add(membership)
        db.commit()
        db.refresh(membership)
    except Exception:
        db.rollback()
        raise

    return membership
