from datetime import datetime, timezone
from typing import Any

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.workflow import Workflow
from app.models.execution import WorkflowExecution
from app.services.workflow_engine import run_workflow


scheduler = BackgroundScheduler(timezone="UTC")


def run_scheduled_workflow(
    workflow_id: int,
    input_data: dict[str, Any] | None = None,
) -> None:
    db: Session = SessionLocal()

    try:
        workflow = (
            db.query(Workflow)
            .filter(
                Workflow.id == workflow_id,
                Workflow.is_enabled.is_(True),
            )
            .first()
        )

        if workflow is None:
            return

        execution = WorkflowExecution(
            workflow_id=workflow.id,
            status="PENDING",
            input_data=input_data or {},
            output_data=None,
            error_details=None,
            started_at=datetime.now(timezone.utc),
        )

        db.add(execution)
        db.commit()
        db.refresh(execution)

        run_workflow(
            db=db,
            workflow=workflow,
            execution=execution,
        )

    except Exception:
        db.rollback()

    finally:
        db.close()


def register_interval_job(
    workflow_id: int,
    interval_seconds: int,
    input_data: dict[str, Any] | None = None,
) -> None:
    if (
        not isinstance(interval_seconds, int)
        or isinstance(interval_seconds, bool)
        or interval_seconds < 1
    ):
        raise ValueError("interval_seconds must be at least 1")

    scheduler.add_job(
        func=run_scheduled_workflow,
        trigger="interval",
        seconds=interval_seconds,
        args=[workflow_id, input_data or {}],
        id=f"workflow_{workflow_id}",
        replace_existing=True,
        max_instances=1,
        coalesce=True,
    )


def remove_scheduled_job(workflow_id: int) -> None:
    job_id = f"workflow_{workflow_id}"

    if scheduler.get_job(job_id):
        scheduler.remove_job(job_id)


def list_scheduled_jobs() -> list[dict[str, Any]]:
    jobs: list[dict[str, Any]] = []

    for job in scheduler.get_jobs():
        if not job.id.startswith("workflow_"):
            continue

        workflow_id_text = job.id.removeprefix("workflow_")

        try:
            workflow_id = int(workflow_id_text)
        except ValueError:
            continue

        next_run_time = getattr(job, "next_run_time", None)

        jobs.append(
            {
                "job_id": job.id,
                "workflow_id": workflow_id,
                "next_run_time": (
                    next_run_time.isoformat()
                    if next_run_time
                    else None
                ),
                "trigger": str(job.trigger),
            }
        )

    return jobs


def start_scheduler() -> None:
    if not scheduler.running:
        scheduler.start()


def stop_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)