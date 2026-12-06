
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.workflow import Workflow
from app.models.execution import WorkflowExecution


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


def get_workflow_query(db: Session, current_user: User):
    query = db.query(Workflow)

    # Admin can view all workflows.
    # Normal users can view only their own workflows.
    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    return query


def get_execution_query(db: Session, current_user: User):
    query = (
        db.query(WorkflowExecution)
        .join(
            Workflow,
            WorkflowExecution.workflow_id == Workflow.id,
        )
    )

    # Admin can view all executions.
    # Normal users can view only their own executions.
    if current_user.role != "admin":
        query = query.filter(
            Workflow.user_id == current_user.id
        )

    return query


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workflows = get_workflow_query(db, current_user)

    total_workflows = workflows.count()

    enabled_workflows = workflows.filter(
        Workflow.is_enabled.is_(True)
    ).count()

    execution_query = get_execution_query(db, current_user)

    total_executions = execution_query.count()

    successful_executions = execution_query.filter(
        WorkflowExecution.status == "SUCCESS"
    ).count()

    failed_executions = execution_query.filter(
        WorkflowExecution.status == "FAILED"
    ).count()

    success_rate = (
        round(
            successful_executions / total_executions * 100,
            2,
        )
        if total_executions > 0
        else 0.0
    )

    return {
        "total_workflows": total_workflows,
        "enabled_workflows": enabled_workflows,
        "disabled_workflows": total_workflows - enabled_workflows,
        "total_executions": total_executions,
        "successful_executions": successful_executions,
        "failed_executions": failed_executions,
        "success_rate_percentage": success_rate,
    }


@router.get("/recent-executions")
def get_recent_executions(
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    executions = (
        get_execution_query(db, current_user)
        .order_by(WorkflowExecution.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": execution.id,
            "workflow_id": execution.workflow_id,
            "workflow_name": execution.workflow.name,
            "status": execution.status,
            "input_data": execution.input_data,
            "output_data": execution.output_data,
            "error_details": execution.error_details,
            "started_at": execution.started_at,
            "ended_at": execution.ended_at,
            "created_at": execution.created_at,
        }
        for execution in executions
    ]
