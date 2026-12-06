from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.workflow_condition import WorkflowCondition
from app.schemas.workflow_condition import (
    WorkflowConditionCreate,
    WorkflowConditionResponse,
)

router = APIRouter(
    prefix="/workflows",
    tags=["Workflow Conditions"],
)


@router.post(
    "/{workflow_id}/conditions",
    response_model=WorkflowConditionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_condition(
    workflow_id: int,
    payload: WorkflowConditionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id,
        Workflow.user_id == current_user.id,
    ).first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    condition = WorkflowCondition(
        workflow_id=workflow.id,
        rule=payload.model_dump(),
    )

    db.add(condition)
    db.commit()
    db.refresh(condition)

    return condition


@router.get(
    "/{workflow_id}/conditions",
    response_model=list[WorkflowConditionResponse],
)
def list_conditions(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id,
        Workflow.user_id == current_user.id,
    ).first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    return (
        db.query(WorkflowCondition)
        .filter(WorkflowCondition.workflow_id == workflow_id)
        .order_by(WorkflowCondition.id.asc())
        .all()
    )