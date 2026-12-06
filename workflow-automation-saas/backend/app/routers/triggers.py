from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.workflow_trigger import WorkflowTrigger
from app.schemas.workflow_trigger import (
    WorkflowTriggerCreate,
    WorkflowTriggerResponse,
)
from app.services.scheduler_service import (
    register_interval_job,
    remove_scheduled_job,
    list_scheduled_jobs,
)

router = APIRouter(
    prefix="/workflows",
    tags=["Workflow Triggers"],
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

    if workflow is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow not found",
        )

    return workflow


@router.post(
    "/{workflow_id}/triggers",
    response_model=WorkflowTriggerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_trigger(
    workflow_id: int,
    payload: WorkflowTriggerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = get_owned_workflow(
        workflow_id,
        current_user.id,
        db,
    )

    configuration = payload.configuration or {}

    if payload.trigger_type == "scheduled":
        interval_seconds = configuration.get("interval_seconds")

        if (
            not isinstance(interval_seconds, int)
            or isinstance(interval_seconds, bool)
            or interval_seconds < 1
        ):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=(
                    "Scheduled triggers require "
                    "interval_seconds >= 1"
                ),
            )

    trigger = WorkflowTrigger(
        workflow_id=workflow.id,
        trigger_type=payload.trigger_type,
        configuration=configuration,
    )

    db.add(trigger)
    db.commit()
    db.refresh(trigger)

    if payload.trigger_type == "scheduled" and workflow.is_enabled:
        try:
            register_interval_job(
                workflow_id=workflow.id,
                interval_seconds=configuration["interval_seconds"],
                input_data=configuration.get("input_data", {}),
            )
        except Exception as exc:
            db.delete(trigger)
            db.commit()

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Unable to register scheduled workflow",
            ) from exc

    return trigger


@router.get(
    "/{workflow_id}/triggers",
    response_model=list[WorkflowTriggerResponse],
)
def list_triggers(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(
        workflow_id,
        current_user.id,
        db,
    )

    return (
        db.query(WorkflowTrigger)
        .filter(
            WorkflowTrigger.workflow_id == workflow_id
        )
        .order_by(WorkflowTrigger.id.asc())
        .all()
    )


@router.get("/scheduler/jobs")
def get_scheduled_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    jobs = list_scheduled_jobs()

    owned_workflows = {
        workflow.id
        for workflow in (
            db.query(Workflow)
            .filter(
                Workflow.user_id == current_user.id
            )
            .all()
        )
    }

    return [
        job
        for job in jobs
        if job["workflow_id"] in owned_workflows
    ]