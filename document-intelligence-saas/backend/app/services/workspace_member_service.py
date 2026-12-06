
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember


def get_workspace_for_manager(
    db: Session,
    workspace_id: int,
    actor: User,
) -> Workspace:
    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    if actor.role != "admin" and workspace.owner_id != actor.id:
        raise PermissionError(
            "Only the workspace owner or system admin can manage members"
        )

    return workspace


def add_workspace_member(
    db: Session,
    workspace_id: int,
    email: str,
    role: str,
) -> WorkspaceMember:
    if role not in {"owner", "member"}:
        raise ValueError("Invalid workspace role")

    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    user = (
        db.query(User)
        .filter(User.email == email.lower())
        .first()
    )

    if user is None:
        raise LookupError("User is not registered")

    if role == "owner" and workspace.owner_id != user.id:
        raise ValueError(
            "Only the workspace creator can hold the owner role"
        )

    existing = (
        db.query(WorkspaceMember)
        .filter(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user.id,
        )
        .first()
    )

    if existing:
        raise ValueError("User is already a workspace member")

    membership = WorkspaceMember(
        workspace_id=workspace_id,
        user_id=user.id,
        role=role,
    )

    try:
        db.add(membership)
        db.commit()
        db.refresh(membership)
        return membership
    except Exception:
        db.rollback()
        raise


def list_workspace_members(
    db: Session,
    workspace_id: int,
) -> list[WorkspaceMember]:
    return (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.workspace_id == workspace_id)
        .order_by(WorkspaceMember.joined_at.asc())
        .all()
    )


def update_workspace_member_role(
    db: Session,
    workspace_id: int,
    user_id: int,
    role: str,
) -> WorkspaceMember:
    if role not in {"owner", "member"}:
        raise ValueError("Invalid workspace role")

    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    membership = (
        db.query(WorkspaceMember)
        .filter(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
        .first()
    )

    if membership is None:
        raise LookupError("Workspace member not found")

    if user_id == workspace.owner_id and role != "owner":
        raise ValueError("The workspace owner's role cannot be changed")

    if role == "owner" and user_id != workspace.owner_id:
        raise ValueError(
            "Workspace ownership cannot be transferred through this endpoint"
        )

    membership.role = role

    try:
        db.commit()
        db.refresh(membership)
        return membership
    except Exception:
        db.rollback()
        raise


def remove_workspace_member(
    db: Session,
    workspace_id: int,
    user_id: int,
) -> None:
    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    if user_id == workspace.owner_id:
        raise ValueError("The workspace owner cannot be removed")

    membership = (
        db.query(WorkspaceMember)
        .filter(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
        .first()
    )

    if membership is None:
        raise LookupError("Workspace member not found")

    try:
        db.delete(membership)
        db.commit()
    except Exception:
        db.rollback()
        raise
