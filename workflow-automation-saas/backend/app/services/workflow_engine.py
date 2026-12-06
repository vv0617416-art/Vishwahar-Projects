
from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from app.models.workflow import Workflow
from app.models.workflow_condition import WorkflowCondition
from app.models.workflow_action import WorkflowAction
from app.models.execution import WorkflowExecution
from app.models.execution_step_log import ExecutionStepLog

from app.services.condition_engine import evaluate_condition
from app.services.action_executor import execute_action


def run_workflow(
    db: Session,
    workflow: Workflow,
    execution: WorkflowExecution,
) -> dict[str, Any]:

    input_data = execution.input_data or {}

    try:
        # Step 1: Check workflow conditions
        conditions = (
            db.query(WorkflowCondition)
            .filter(WorkflowCondition.workflow_id == workflow.id)
            .order_by(WorkflowCondition.id.asc())
            .all()
        )

        for condition in conditions:
            is_satisfied = evaluate_condition(
                condition.rule,
                input_data,
            )

            if not is_satisfied:
                execution.status = "FAILED"
                execution.output_data = {
                    "message": "Workflow condition not satisfied",
                    "failed_condition": condition.rule,
                }
                execution.ended_at = datetime.now(timezone.utc)

                db.commit()
                return execution.output_data

        # Step 2: Execute workflow actions
        actions = (
            db.query(WorkflowAction)
            .filter(WorkflowAction.workflow_id == workflow.id)
            .order_by(WorkflowAction.position.asc())
            .all()
        )

        action_results = []

        for action in actions:
            # Record action start time
            action_started_at = datetime.now(timezone.utc)

            step_log = ExecutionStepLog(
                execution_id=execution.id,
                action_id=action.id,
                status="PENDING",
                input_data=input_data,
                output_data=None,
                error_details=None,
                started_at=action_started_at,
            )

            db.add(step_log)
            db.flush()

            try:
                result = execute_action(
                    action.action_type,
                    action.configuration or {},
                    input_data,
                )

                step_log.status = result["status"]
                step_log.output_data = result
                step_log.ended_at = datetime.now(timezone.utc)

                action_results.append(result)

                if result["status"] != "SUCCESS":
                    step_log.error_details = result.get("message")
                    execution.status = "FAILED"
                    execution.error_details = result.get("message")
                    break

            except Exception as action_error:
                step_log.status = "FAILED"
                step_log.error_details = str(action_error)
                step_log.ended_at = datetime.now(timezone.utc)

                execution.status = "FAILED"
                execution.error_details = str(action_error)

                raise

        else:
            execution.status = "SUCCESS"

        execution.output_data = {
            "message": "Workflow processing completed",
            "actions": action_results,
        }

        execution.ended_at = datetime.now(timezone.utc)

        db.commit()

        return execution.output_data

    except Exception as exc:
        db.rollback()

        execution.status = "FAILED"
        execution.error_details = str(exc)
        execution.ended_at = datetime.now(timezone.utc)

        db.add(execution)
        db.commit()

        raise
