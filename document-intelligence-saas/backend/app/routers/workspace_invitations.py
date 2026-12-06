
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.workspace_invitation import (
    WorkspaceInvitationAccept,
    WorkspaceInvitationCreate,
    WorkspaceInvitationResponse,
)
from app.schemas.workspace_member import WorkspaceMemberResponse
from app.services.workspace_invitation_service import (
    accept_workspace_invitation,
    create_workspace_invitation,
)

router = APIRouter(
    prefix="/workspaces",
    tags=["Workspace Invitations"],
)


@router.post(
    "/{workspace_id}/invitations",
    response_model=WorkspaceInvitationResponse,
    status_code=status.HTTP_201_CREATED,
)
def invite_workspace_member(
    workspace_id: int,
    request: WorkspaceInvitationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_workspace_invitation(
            db=db,
            workspace_id=workspace_id,
            invited_by=current_user,
            email=str(request.email).lower(),
            role=request.role,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        )


@router.post(
    "/invitations/accept",
    response_model=WorkspaceMemberResponse,
)
def accept_invitation(
    request: WorkspaceInvitationAccept,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return accept_workspace_invitation(
            db=db,
            token=request.token,
            current_user=current_user,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )
