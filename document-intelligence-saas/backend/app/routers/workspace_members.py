
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.workspace_member import (
    WorkspaceMemberInvite,
    WorkspaceMemberResponse,
    WorkspaceMemberRoleUpdate,
)
from app.services.audit_service import create_audit_log
from app.services.workspace_member_service import (
    add_workspace_member,
    get_workspace_for_manager,
    list_workspace_members,
    remove_workspace_member,
    update_workspace_member_role,
)
from app.services.workspace_service import get_workspace_for_user

router = APIRouter(
    prefix="/workspaces/{workspace_id}/members",
    tags=["Workspace Members"],
)


@router.post(
    "",
    response_model=WorkspaceMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_member(
    workspace_id: int,
    request: WorkspaceMemberInvite,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        get_workspace_for_manager(db, workspace_id, current_user)

        return add_workspace_member(
            db=db,
            workspace_id=workspace_id,
            email=str(request.email).lower(),
            role=request.role,
        )

    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))


@router.get("", response_model=list[WorkspaceMemberResponse])
def get_members(
    workspace_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workspace = get_workspace_for_user(
        db,
        workspace_id,
        current_user.id,
    )

    if workspace is None:
        raise HTTPException(
            status_code=404,
            detail="Workspace not found",
        )

    return list_workspace_members(db, workspace_id)


@router.patch(
    "/{user_id}",
    response_model=WorkspaceMemberResponse,
)
def change_member_role(
    workspace_id: int,
    user_id: int,
    request: WorkspaceMemberRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        get_workspace_for_manager(db, workspace_id, current_user)

        membership = update_workspace_member_role(
            db=db,
            workspace_id=workspace_id,
            user_id=user_id,
            role=request.role,
        )

        create_audit_log(
            db=db,
            user_id=current_user.id,
            workspace_id=workspace_id,
            action="WORKSPACE_MEMBER_ROLE_UPDATED",
            entity_type="workspace_member",
            entity_id=membership.id,
            details=f"User {user_id} role set to {request.role}",
        )

        return membership

    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_member(
    workspace_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        get_workspace_for_manager(db, workspace_id, current_user)

        remove_workspace_member(
            db=db,
            workspace_id=workspace_id,
            user_id=user_id,
        )

        create_audit_log(
            db=db,
            user_id=current_user.id,
            workspace_id=workspace_id,
            action="WORKSPACE_MEMBER_REMOVED",
            entity_type="workspace_member",
            entity_id=user_id,
            details=f"Removed user {user_id} from workspace",
        )

    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc))

    return None
