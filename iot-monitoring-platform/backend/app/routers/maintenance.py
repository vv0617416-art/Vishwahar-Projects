
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.device import Device
from app.models.maintenance_log import MaintenanceLog
from app.models.maintenance_task import MaintenanceTask
from app.schemas.maintenance import (
    MaintenanceLogCreate,
    MaintenanceLogResponse,
    MaintenanceTaskCreate,
    MaintenanceTaskResponse,
    MaintenanceTaskUpdate,
)


router = APIRouter(
    prefix="/maintenance",
    tags=["Maintenance"],
)


def require_admin_or_operator(current_user):
    if current_user.role not in {"Admin", "Operator"}:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only Admin and Operator can manage maintenance tasks",
        )


@router.post(
    "/tasks",
    response_model=MaintenanceTaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_maintenance_task(
    task_data: MaintenanceTaskCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    device = (
        db.query(Device)
        .filter(
            Device.id == task_data.device_id,
            Device.is_active.is_(True),
        )
        .first()
    )

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active device not found",
        )

    if device.site.organization_id != task_data.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Device does not belong to this organization",
        )

    if task_data.assigned_to is not None:
        from app.models.user import User

        assignee = (
            db.query(User)
            .filter(
                User.id == task_data.assigned_to,
                User.is_active.is_(True),
            )
            .first()
        )

        if assignee is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active assigned user not found",
            )

    task = MaintenanceTask(
        **task_data.model_dump(),
        created_by=current_admin.id,
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


@router.get("/tasks", response_model=list[MaintenanceTaskResponse])
def list_maintenance_tasks(
    task_status: str | None = Query(default=None, alias="status"),
    device_id: int | None = Query(default=None, gt=0),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(MaintenanceTask)

    if current_user.organization_id is not None:
        query = query.filter(
            MaintenanceTask.organization_id == current_user.organization_id
        )

    if task_status is not None:
        allowed_statuses = {
            "PENDING",
            "IN_PROGRESS",
            "COMPLETED",
            "CANCELLED",
        }

        if task_status not in allowed_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid maintenance task status",
            )

        query = query.filter(MaintenanceTask.status == task_status)

    if device_id is not None:
        query = query.filter(MaintenanceTask.device_id == device_id)

    return (
        query.order_by(MaintenanceTask.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get(
    "/tasks/{task_id}",
    response_model=MaintenanceTaskResponse,
)
def get_maintenance_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(MaintenanceTask).filter(
        MaintenanceTask.id == task_id
    )

    if current_user.organization_id is not None:
        query = query.filter(
            MaintenanceTask.organization_id == current_user.organization_id
        )

    task = query.first()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance task not found",
        )

    return task


@router.patch(
    "/tasks/{task_id}",
    response_model=MaintenanceTaskResponse,
)
def update_maintenance_task(
    task_id: int,
    task_data: MaintenanceTaskUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_operator(current_user)

    query = db.query(MaintenanceTask).filter(
        MaintenanceTask.id == task_id
    )

    if current_user.organization_id is not None:
        query = query.filter(
            MaintenanceTask.organization_id == current_user.organization_id
        )

    task = query.first()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance task not found",
        )

    updates = task_data.model_dump(exclude_unset=True)

    # Operators can update task status and completion notes only.
    if current_user.role == "Operator":
        allowed_fields = {"status", "completion_notes"}
        disallowed_fields = set(updates) - allowed_fields

        if disallowed_fields:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Operators can update only task status and completion notes",
            )

        # Operators can update only tasks assigned to themselves.
        if task.assigned_to != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can update only maintenance tasks assigned to you",
            )

    new_device_id = updates.get("device_id", task.device_id)
    new_organization_id = updates.get(
        "organization_id",
        task.organization_id,
    )

    if (
        "device_id" in updates
        or "organization_id" in updates
    ):
        device = (
            db.query(Device)
            .filter(
                Device.id == new_device_id,
                Device.is_active.is_(True),
            )
            .first()
        )

        if device is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active device not found",
            )

        if device.site.organization_id != new_organization_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Device does not belong to this organization",
            )

    if "assigned_to" in updates and updates["assigned_to"] is not None:
        from app.models.user import User

        assignee = (
            db.query(User)
            .filter(
                User.id == updates["assigned_to"],
                User.is_active.is_(True),
            )
            .first()
        )

        if assignee is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active assigned user not found",
            )

    if updates.get("status") == "COMPLETED":
        task.completed_at = datetime.now(timezone.utc)

    for field, value in updates.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)

    return task


@router.post(
    "/tasks/{task_id}/logs",
    response_model=MaintenanceLogResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_maintenance_log(
    task_id: int,
    log_data: MaintenanceLogCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    require_admin_or_operator(current_user)

    query = db.query(MaintenanceTask).filter(
        MaintenanceTask.id == task_id
    )

    if current_user.organization_id is not None:
        query = query.filter(
            MaintenanceTask.organization_id == current_user.organization_id
        )

    task = query.first()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance task not found",
        )

    if (
        current_user.role == "Operator"
        and task.assigned_to != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can add logs only to tasks assigned to you",
        )

    log = MaintenanceLog(
        maintenance_task_id=task_id,
        technician_id=current_user.id,
        **log_data.model_dump(),
    )

    db.add(log)
    db.commit()
    db.refresh(log)

    return log


@router.get(
    "/tasks/{task_id}/logs",
    response_model=list[MaintenanceLogResponse],
)
def list_maintenance_logs(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    task_query = db.query(MaintenanceTask).filter(
        MaintenanceTask.id == task_id
    )

    if current_user.organization_id is not None:
        task_query = task_query.filter(
            MaintenanceTask.organization_id == current_user.organization_id
        )

    task = task_query.first()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Maintenance task not found",
        )

    return (
        db.query(MaintenanceLog)
        .filter(MaintenanceLog.maintenance_task_id == task_id)
        .order_by(MaintenanceLog.logged_at.desc())
        .all()
    )
