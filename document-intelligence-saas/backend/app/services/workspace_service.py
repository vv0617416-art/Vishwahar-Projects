
from sqlalchemy.orm import Session

from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember


def create_workspace(
    db: Session,
    name: str,
    description: str | None,
    owner_id: int,
) -> Workspace:
    workspace = Workspace(
        name=name,
        description=description,
        owner_id=owner_id,
    )

    db.add(workspace)
    db.flush()

    membership = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=owner_id,
        role="owner",
    )

    db.add(membership)
    db.commit()
    db.refresh(workspace)

    return workspace


def get_user_workspaces(
    db: Session,
    user_id: int,
) -> list[Workspace]:
    return (
        db.query(Workspace)
        .join(
            WorkspaceMember,
            WorkspaceMember.workspace_id == Workspace.id,
        )
        .filter(WorkspaceMember.user_id == user_id)
        .order_by(Workspace.created_at.desc())
        .all()
    )


def get_workspace_for_user(
    db: Session,
    workspace_id: int,
    user_id: int,
) -> Workspace | None:
    return (
        db.query(Workspace)
        .join(
            WorkspaceMember,
            WorkspaceMember.workspace_id == Workspace.id,
        )
        .filter(
            Workspace.id == workspace_id,
            WorkspaceMember.user_id == user_id,
        )
        .first()
    )
