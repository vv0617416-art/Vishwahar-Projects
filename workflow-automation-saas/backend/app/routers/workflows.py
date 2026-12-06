
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.workflow_trigger import WorkflowTrigger
from app.schemas.workflow import (
    WorkflowCreate,
    WorkflowResponse,
    WorkflowUpdate,
)
from app.services.scheduler_service import (
    register_interval_job,
    remove_scheduled_job,
)

router = APIRouter(prefix="/workflows", tags=["Workflows"])


# CREATE WORKFLOW
@router.post(
    "",
    response_model=WorkflowResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workflow(
    payload: WorkflowCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = Workflow(
        user_id=current_user.id,
        name=payload.name,
        description=payload.description,
    )

    db.add(workflow)
    db.commit()
    db.refresh(workflow)

    return workflow


# LIST WORKFLOWS
# Admin: all workflows
# Normal user: own workflows only
@router.get("")
def list_workflows(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Workflow)

    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    if search and search.strip():
        query = query.filter(
            Workflow.name.ilike(f"%{search.strip()}%")
        )

    total = query.count()

    items = (
        query.order_by(Workflow.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
    }


# GET SINGLE WORKFLOW
@router.get("/{workflow_id}", response_model=WorkflowResponse)
def get_workflow(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Workflow).filter(
        Workflow.id == workflow_id
    )

    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    workflow = query.first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    return workflow


# UPDATE WORKFLOW
@router.put("/{workflow_id}", response_model=WorkflowResponse)
def update_workflow(
    workflow_id: int,
    payload: WorkflowUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Workflow).filter(
        Workflow.id == workflow_id
    )

    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    workflow = query.first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    for field, value in payload.model_dump(
        exclude_unset=True
    ).items():
        setattr(workflow, field, value)

    db.commit()
    db.refresh(workflow)

    return workflow


# DELETE WORKFLOW
@router.delete(
    "/{workflow_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_workflow(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Workflow).filter(
        Workflow.id == workflow_id
    )

    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    workflow = query.first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    remove_scheduled_job(workflow.id)

    db.delete(workflow)
    db.commit()


# ENABLE / DISABLE WORKFLOW
@router.patch(
    "/{workflow_id}/status",
    response_model=WorkflowResponse,
)
def update_workflow_status(
    workflow_id: int,
    enabled: bool = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Workflow).filter(
        Workflow.id == workflow_id
    )

    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    workflow = query.first()

    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    workflow.is_enabled = enabled

    db.commit()
    db.refresh(workflow)

    if not enabled:
        remove_scheduled_job(workflow.id)

    else:
        scheduled_trigger = (
            db.query(WorkflowTrigger)
            .filter(
                WorkflowTrigger.workflow_id == workflow.id,
                WorkflowTrigger.trigger_type == "scheduled",
            )
            .order_by(WorkflowTrigger.id.desc())
            .first()
        )

        if scheduled_trigger:
            configuration = (
                scheduled_trigger.configuration or {}
            )

            interval_seconds = configuration.get(
                "interval_seconds"
            )

            if (
                isinstance(interval_seconds, int)
                and not isinstance(interval_seconds, bool)
                and interval_seconds >= 1
            ):
                register_interval_job(
                    workflow_id=workflow.id,
                    interval_seconds=interval_seconds,
                    input_data=configuration.get(
                        "input_data", {}
                    ),
                )

    return workflow
