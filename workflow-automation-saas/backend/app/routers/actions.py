from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.workflow_action import WorkflowAction
from app.schemas.workflow_action import (
    WorkflowActionCreate,
    WorkflowActionUpdate,
    WorkflowActionResponse,
)

router = APIRouter(
    prefix="/workflows",
    tags=["Workflow Actions"],
)


def get_owned_workflow(
    workflow_id: int,
    user_id: int,
    db: Session,
) -> Workflow:
    workflow = (
        db.query(Workflow)
        .filter(
            Workflow.id == workflow_id,
            Workflow.user_id == user_id,
        )
        .first()
    )

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    return workflow


@router.post(
    "/{workflow_id}/actions",
    response_model=WorkflowActionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_action(
    workflow_id: int,
    payload: WorkflowActionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = get_owned_workflow(
        workflow_id, current_user.id, db
    )

    action = WorkflowAction(
        workflow_id=workflow.id,
        action_type=payload.action_type,
        configuration=payload.configuration,
        position=payload.position,
    )

    db.add(action)
    db.commit()
    db.refresh(action)

    return action


@router.get(
    "/{workflow_id}/actions",
    response_model=list[WorkflowActionResponse],
)
def list_actions(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    return (
        db.query(WorkflowAction)
        .filter(WorkflowAction.workflow_id == workflow_id)
        .order_by(WorkflowAction.position.asc())
        .all()
    )


@router.get(
    "/{workflow_id}/actions/{action_id}",
    response_model=WorkflowActionResponse,
)
def get_action(
    workflow_id: int,
    action_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    action = (
        db.query(WorkflowAction)
        .filter(
            WorkflowAction.id == action_id,
            WorkflowAction.workflow_id == workflow_id,
        )
        .first()
    )

    if not action:
        raise HTTPException(
            status_code=404,
            detail="Action not found",
        )

    return action


@router.put(
    "/{workflow_id}/actions/{action_id}",
    response_model=WorkflowActionResponse,
)
def update_action(
    workflow_id: int,
    action_id: int,
    payload: WorkflowActionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    action = (
        db.query(WorkflowAction)
        .filter(
            WorkflowAction.id == action_id,
            WorkflowAction.workflow_id == workflow_id,
        )
        .first()
    )

    if not action:
        raise HTTPException(
            status_code=404,
            detail="Action not found",
        )

    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(action, field, value)

    db.commit()
    db.refresh(action)

    return action


@router.delete(
    "/{workflow_id}/actions/{action_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_action(
    workflow_id: int,
    action_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    action = (
        db.query(WorkflowAction)
        .filter(
            WorkflowAction.id == action_id,
            WorkflowAction.workflow_id == workflow_id,
        )
        .first()
    )

    if not action:
        raise HTTPException(
            status_code=404,
            detail="Action not found",
        )

    db.delete(action)
    db.commit()