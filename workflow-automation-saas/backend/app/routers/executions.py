
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.execution import WorkflowExecution
from app.models.execution_step_log import ExecutionStepLog
from app.schemas.execution import (
    ExecutionCreate,
    ExecutionResponse,
    ExecutionStepLogResponse,
    ExecutionRetryResponse,
)
from app.services.workflow_engine import run_workflow


router = APIRouter(
    prefix="/workflows",
    tags=["Workflow Executions"],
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


def execute_and_save(
    db: Session,
    workflow: Workflow,
    execution: WorkflowExecution,
) -> WorkflowExecution:
    try:
        run_workflow(
            db=db,
            workflow=workflow,
            execution=execution,
        )
        db.refresh(execution)
        return execution

    except Exception:
        db.rollback()

        # Keep a failed execution record when possible.
        failed_execution = (
            db.query(WorkflowExecution)
            .filter(WorkflowExecution.id == execution.id)
            .first()
        )

        if failed_execution:
            failed_execution.status = "FAILED"
            failed_execution.error_details = (
                "An error occurred while executing the workflow"
            )
            failed_execution.ended_at = datetime.now(timezone.utc)
            db.commit()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Workflow execution failed",
        )


@router.post(
    "/{workflow_id}/execute",
    response_model=ExecutionResponse,
    status_code=status.HTTP_201_CREATED,
)
def execute_workflow(
    workflow_id: int,
    payload: ExecutionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = get_owned_workflow(
        workflow_id, current_user.id, db
    )

    if not workflow.is_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workflow is disabled",
        )

    execution = WorkflowExecution(
        workflow_id=workflow.id,
        status="PENDING",
        input_data=payload.input_data,
        output_data=None,
        error_details=None,
        started_at=datetime.now(timezone.utc),
    )

    db.add(execution)
    db.commit()
    db.refresh(execution)

    return execute_and_save(db, workflow, execution)


@router.get(
    "/{workflow_id}/executions",
    response_model=list[ExecutionResponse],
)
def list_executions(
    workflow_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    return (
        db.query(WorkflowExecution)
        .filter(
            WorkflowExecution.workflow_id == workflow_id
        )
        .order_by(WorkflowExecution.id.desc())
        .all()
    )


@router.get(
    "/{workflow_id}/executions/{execution_id}",
    response_model=ExecutionResponse,
)
def get_execution(
    workflow_id: int,
    execution_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    execution = (
        db.query(WorkflowExecution)
        .filter(
            WorkflowExecution.id == execution_id,
            WorkflowExecution.workflow_id == workflow_id,
        )
        .first()
    )

    if not execution:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution not found",
        )

    return execution


@router.get(
    "/{workflow_id}/executions/{execution_id}/logs",
    response_model=list[ExecutionStepLogResponse],
)
def list_execution_logs(
    workflow_id: int,
    execution_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_workflow(workflow_id, current_user.id, db)

    execution = (
        db.query(WorkflowExecution)
        .filter(
            WorkflowExecution.id == execution_id,
            WorkflowExecution.workflow_id == workflow_id,
        )
        .first()
    )

    if not execution:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution not found",
        )

    return (
        db.query(ExecutionStepLog)
        .filter(
            ExecutionStepLog.execution_id == execution_id
        )
        .order_by(ExecutionStepLog.id.asc())
        .all()
    )


@router.post(
    "/{workflow_id}/executions/{execution_id}/retry",
    response_model=ExecutionRetryResponse,
)
def retry_execution(
    workflow_id: int,
    execution_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflow = get_owned_workflow(
        workflow_id, current_user.id, db
    )

    original = (
        db.query(WorkflowExecution)
        .filter(
            WorkflowExecution.id == execution_id,
            WorkflowExecution.workflow_id == workflow_id,
        )
        .first()
    )

    if not original:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Execution not found",
        )

    if original.status != "FAILED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only failed executions can be retried",
        )

    if not workflow.is_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workflow is disabled",
        )

    retry = WorkflowExecution(
        workflow_id=workflow.id,
        status="PENDING",
        input_data=original.input_data or {},
        output_data=None,
        error_details=None,
        retry_of_id=original.id,
        started_at=datetime.now(timezone.utc),
    )

    db.add(retry)
    db.commit()
    db.refresh(retry)

    result = execute_and_save(db, workflow, retry)

    return {
        "message": "Workflow retry completed",
        "original_execution_id": original.id,
        "retry_execution": result,
    }
