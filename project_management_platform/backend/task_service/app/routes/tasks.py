
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import jwt, JWTError

from app.core.database import get_db
from app.core.config import SECRET_KEY, ALGORITHM

from app.models.task import Task
from app.models.task_dependency import TaskDependency
from app.models.task_activity import TaskActivity

from app.schemas.task import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskStatusUpdate
)

from app.schemas.task_dependency import (
    TaskDependencyCreate,
    TaskDependencyResponse
)

from app.schemas.task_activity import TaskActivityResponse


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)

security = HTTPBearer()

VALID_STATUSES = [
    "Todo",
    "In Progress",
    "In Review",
    "Completed"
]

VALID_PRIORITIES = [
    "Low",
    "Medium",
    "High",
    "Urgent"
]


# GET CURRENT USER FROM JWT
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")
        role = payload.get("role")

        if user_id is None or role is None:
            raise HTTPException(
                status_code=401,
                detail="Token does not contain user ID or role. Please login again."
            )

        return {
            "user_id": int(user_id),
            "role": role
        }

    except (JWTError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# CHECK TASK ACCESS BASED ON ROLE
def check_task_access(task: Task, current_user: dict):

    user_id = current_user["user_id"]
    role = current_user["role"]

    # Admin can access all tasks
    if role == "Admin":
        return

    # Project Manager can access only tasks created by them
    if role == "Project Manager":
        if task.created_by == user_id:
            return

        raise HTTPException(
            status_code=403,
            detail="You can access only tasks created by you"
        )

    # Team Member can access only tasks assigned to them
    if role == "Team Member":
        if task.assigned_to == user_id:
            return

        raise HTTPException(
            status_code=403,
            detail="You can access only tasks assigned to you"
        )

    raise HTTPException(
        status_code=403,
        detail="Access denied"
    )


# GET TASK OR 404
def get_task_or_404(task_id: int, db: Session):

    task = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


# RECORD TASK ACTIVITY
def record_activity(
    db: Session,
    task_id: int,
    user_id: int,
    action: str,
    details: str
):
    activity = TaskActivity(
        task_id=task_id,
        user_id=user_id,
        action=action,
        details=details
    )

    db.add(activity)


# CREATE TASK
@router.post(
    "/",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    user_id = current_user["user_id"]
    role = current_user["role"]

    if role not in ["Admin", "Project Manager"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin and Project Manager can create tasks"
        )

    if task_data.priority not in VALID_PRIORITIES:
        raise HTTPException(
            status_code=400,
            detail="Invalid priority"
        )

    if task_data.assigned_to <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid assigned user ID"
        )

    task = Task(
        project_id=task_data.project_id,
        title=task_data.title,
        description=task_data.description,
        assigned_to=task_data.assigned_to,
        created_by=user_id,
        priority=task_data.priority,
        due_date=task_data.due_date,
        status="Todo"
    )

    db.add(task)
    db.flush()

    record_activity(
        db,
        task.id,
        user_id,
        "Created",
        f"Task '{task.title}' was created"
    )

    db.commit()
    db.refresh(task)

    return task


# GET TASKS BY PROJECT - ROLE BASED FILTERING
@router.get("/", response_model=list[TaskResponse])
def get_tasks(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    user_id = current_user["user_id"]
    role = current_user["role"]

    query = db.query(Task).filter(
        Task.project_id == project_id
    )

    if role == "Admin":
        # Admin can see every task in the selected project
        pass

    elif role == "Project Manager":
        # Project Manager sees only tasks created by them
        query = query.filter(
            Task.created_by == user_id
        )

    elif role == "Team Member":
        # Team Member sees only tasks assigned to them
        query = query.filter(
            Task.assigned_to == user_id
        )

    else:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    tasks = query.order_by(
        Task.created_at.desc()
    ).all()

    return tasks


# GET TASK BY ID
@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    check_task_access(task, current_user)

    return task


# UPDATE TASK
@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    role = current_user["role"]
    user_id = current_user["user_id"]

    if role == "Admin":
        pass

    elif role == "Project Manager":
        check_task_access(task, current_user)

    else:
        raise HTTPException(
            status_code=403,
            detail="Only Admin or the task creator can update task details"
        )

    update_data = task_data.model_dump(
        exclude_unset=True
    )

    if "status" in update_data:
        if update_data["status"] not in VALID_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid task status"
            )

        if update_data["status"] == "Completed":
            dependencies = (
                db.query(TaskDependency)
                .filter(TaskDependency.task_id == task_id)
                .all()
            )

            for dependency in dependencies:
                required_task = get_task_or_404(
                    dependency.depends_on_task_id,
                    db
                )

                if required_task.status != "Completed":
                    raise HTTPException(
                        status_code=400,
                        detail="Complete dependent tasks first"
                    )

    if "priority" in update_data:
        if update_data["priority"] not in VALID_PRIORITIES:
            raise HTTPException(
                status_code=400,
                detail="Invalid priority"
            )

    changes = []

    for field, value in update_data.items():

        old_value = getattr(task, field)

        if old_value != value:
            changes.append(
                f"{field}: {old_value} -> {value}"
            )

        setattr(task, field, value)

    if changes:
        record_activity(
            db,
            task.id,
            user_id,
            "Updated",
            "; ".join(changes)
        )

    db.commit()
    db.refresh(task)

    return task


# UPDATE TASK STATUS
@router.patch("/{task_id}/status", response_model=TaskResponse)
def update_task_status(
    task_id: int,
    status_data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    # Admin, task creator Project Manager, or assigned Team Member
    check_task_access(task, current_user)

    if status_data.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid task status"
        )

    if status_data.status == "Completed":

        dependencies = (
            db.query(TaskDependency)
            .filter(TaskDependency.task_id == task_id)
            .all()
        )

        for dependency in dependencies:

            required_task = get_task_or_404(
                dependency.depends_on_task_id,
                db
            )

            if required_task.status != "Completed":
                raise HTTPException(
                    status_code=400,
                    detail="Complete dependent tasks first"
                )

    old_status = task.status

    task.status = status_data.status

    if old_status != status_data.status:

        record_activity(
            db,
            task.id,
            current_user["user_id"],
            "Status Changed",
            f"Status changed from {old_status} to {status_data.status}"
        )

    db.commit()
    db.refresh(task)

    return task


# ADD TASK DEPENDENCY
@router.post(
    "/{task_id}/dependencies",
    response_model=TaskDependencyResponse,
    status_code=status.HTTP_201_CREATED
)
def add_task_dependency(
    task_id: int,
    dependency_data: TaskDependencyCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    role = current_user["role"]

    if role not in ["Admin", "Project Manager"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin and Project Manager can add dependencies"
        )

    check_task_access(task, current_user)

    depends_on_task = get_task_or_404(
        dependency_data.depends_on_task_id,
        db
    )

    if task_id == dependency_data.depends_on_task_id:
        raise HTTPException(
            status_code=400,
            detail="A task cannot depend on itself"
        )

    if task.project_id != depends_on_task.project_id:
        raise HTTPException(
            status_code=400,
            detail="Tasks must belong to the same project"
        )

    existing = (
        db.query(TaskDependency)
        .filter(
            TaskDependency.task_id == task_id,
            TaskDependency.depends_on_task_id
            == dependency_data.depends_on_task_id
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Dependency already exists"
        )

    dependency = TaskDependency(
        task_id=task_id,
        depends_on_task_id=dependency_data.depends_on_task_id
    )

    db.add(dependency)

    record_activity(
        db,
        task.id,
        current_user["user_id"],
        "Dependency Added",
        f"Task depends on task ID {depends_on_task.id}"
    )

    db.commit()
    db.refresh(dependency)

    return dependency


# GET TASK DEPENDENCIES
@router.get(
    "/{task_id}/dependencies",
    response_model=list[TaskDependencyResponse]
)
def get_task_dependencies(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    check_task_access(task, current_user)

    return (
        db.query(TaskDependency)
        .filter(TaskDependency.task_id == task_id)
        .all()
    )


# GET TASK ACTIVITY HISTORY
@router.get(
    "/{task_id}/activities",
    response_model=list[TaskActivityResponse]
)
def get_task_activities(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    check_task_access(task, current_user)

    activities = (
        db.query(TaskActivity)
        .filter(TaskActivity.task_id == task_id)
        .order_by(TaskActivity.created_at.desc())
        .all()
    )

    return activities


# DELETE TASK
@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    task = get_task_or_404(task_id, db)

    role = current_user["role"]

    if role == "Admin":
        pass

    elif role == "Project Manager":
        check_task_access(task, current_user)

    else:
        raise HTTPException(
            status_code=403,
            detail="Only Admin or the task creator can delete tasks"
        )

    db.query(TaskDependency).filter(
        (TaskDependency.task_id == task_id)
        | (TaskDependency.depends_on_task_id == task_id)
    ).delete(synchronize_session=False)

    db.query(TaskActivity).filter(
        TaskActivity.task_id == task_id
    ).delete(synchronize_session=False)

    db.delete(task)
    db.commit()

    return {
        "message": "Task deleted successfully"
    }
