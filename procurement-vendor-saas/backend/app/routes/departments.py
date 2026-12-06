
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.db.database import get_db
from app.models.department import Department
from app.models.user import User

router = APIRouter(
    prefix="/departments",
    tags=["Department Management"],
)


class DepartmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = None


class DepartmentResponse(BaseModel):
    id: int
    name: str
    description: str | None

    model_config = {"from_attributes": True}


def check_department_access(
    department_id: int,
    current_user: User,
    db: Session,
) -> Department:
    department = db.get(Department, department_id)

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found",
        )

    if (
        current_user.role != "admin"
        and current_user.department_id != department_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can only access your assigned department",
        )

    return department


@router.post(
    "",
    response_model=DepartmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_department(
    data: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=422,
            detail="Department name cannot be empty",
        )

    existing = db.query(Department).filter(
        Department.name == name
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Department already exists",
        )

    department = Department(
        name=name,
        description=data.description,
    )

    try:
        db.add(department)
        db.commit()
        db.refresh(department)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create department",
        )

    return department


@router.get(
    "",
    response_model=list[DepartmentResponse],
)
def list_departments(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager", "approver")
    ),
):
    query = db.query(Department)

    if current_user.role != "admin":
        if current_user.department_id is None:
            return []

        query = query.filter(
            Department.id == current_user.department_id
        )

    return (
        query.order_by(Department.id)
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )


@router.get(
    "/{department_id}",
    response_model=DepartmentResponse,
)
def get_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager", "approver")
    ),
):
    return check_department_access(
        department_id,
        current_user,
        db,
    )


@router.patch(
    "/{department_id}",
    response_model=DepartmentResponse,
)
def update_department(
    department_id: int,
    data: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    department = db.get(Department, department_id)

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found",
        )

    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=422,
            detail="Department name cannot be empty",
        )

    existing = (
        db.query(Department)
        .filter(
            Department.name == name,
            Department.id != department_id,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Department name already exists",
        )

    department.name = name
    department.description = data.description

    try:
        db.commit()
        db.refresh(department)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update department",
        )

    return department


@router.delete(
    "/{department_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    department = db.get(Department, department_id)

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found",
        )

    try:
        db.delete(department)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail=(
                "Cannot delete department because it may be "
                "assigned to existing users or RFQs"
            ),
        )
