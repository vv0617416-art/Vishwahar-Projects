
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.workflow import Workflow
from app.models.workflow_trigger import WorkflowTrigger
from app.models.execution import WorkflowExecution
from app.services.workflow_engine import run_workflow

from datetime import datetime, timezone
from typing import Any

router = APIRouter(
    prefix="/webhooks",
    tags=["Webhooks"],
)


@router.post("/{workflow_id}")
def trigger_webhook(
    workflow_id: int,
    payload: dict[str, Any],
    db: Session = Depends(get_db),
):
    # Step 1: Check workflow exists and is enabled
    workflow = (
        db.query(Workflow)
        .filter(
            Workflow.id == workflow_id,
            Workflow.is_enabled.is_(True),
        )
        .first()
    )

    if workflow is None:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found or disabled",
        )

    # Step 2: Check webhook trigger exists
    trigger = (
        db.query(WorkflowTrigger)
        .filter(
            WorkflowTrigger.workflow_id == workflow_id,
            WorkflowTrigger.trigger_type == "webhook",
        )
        .first()
    )

    if trigger is None:
        raise HTTPException(
            status_code=404,
            detail="Webhook trigger not configured for this workflow",
        )

    # Step 3: Create execution record
    execution = WorkflowExecution(
        workflow_id=workflow.id,
        status="PENDING",
        input_data=payload,
        output_data=None,
        error_details=None,
        started_at=datetime.now(timezone.utc),
    )

    db.add(execution)
    db.commit()
    db.refresh(execution)

    # Step 4: Execute workflow
    try:
        run_workflow(
            db=db,
            workflow=workflow,
            execution=execution,
        )
        db.refresh(execution)

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Webhook workflow execution failed",
        )

    return {
        "message": "Webhook received and workflow processed",
        "execution_id": execution.id,
        "status": execution.status,
        "output_data": execution.output_data,
    }
