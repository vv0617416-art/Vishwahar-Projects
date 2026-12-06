
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.core.security import hash_password
from app.db.database import get_db

from app.models.department import Department
from app.models.user import User
from app.models.vendor import Vendor

from app.schemas.user import UserCreate, UserResponse


router = APIRouter(
    prefix="/users",
    tags=["User Management"],
)


@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    email = str(data.email).strip().lower()
    role = str(data.role).lower()

    existing = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    if data.department_id is not None:
        department = db.get(Department, data.department_id)

        if department is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Department not found",
            )

    if len(data.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must not exceed 72 UTF-8 bytes",
        )

    user = User(
        full_name=data.full_name.strip(),
        email=email,
        hashed_password=hash_password(data.password),
        role=role,
        department_id=data.department_id,
        is_active=True,
    )

    try:
        db.add(user)
        db.flush()

        if role == "vendor":
            vendor = Vendor(
                user_id=user.id,
                company_name=f"{data.full_name.strip()}'s Company",
                contact_name=data.full_name.strip(),
                verification_status="pending",
            )
            db.add(vendor)

        db.commit()
        db.refresh(user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user and vendor profile",
        )

    return user


@router.get(
    "",
    response_model=list[UserResponse],
)
def list_users(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=100, ge=1, le=100),
    role: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    query = db.query(User)

    if role:
        query = query.filter(User.role == role.strip().lower())

    users = (
        query
        .order_by(User.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return users


@router.get(
    "/{user_id}",
    response_model=UserResponse,
)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return user
