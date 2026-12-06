from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.organization import Organization
from app.schemas.user import UserCreate, UserResponse
from app.core.deps import require_role
from app.core.security import hash_password


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.post(
    "/",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("super_admin", "agency_admin")
    )
):
    # Super Admin can create Agency Admin
    if current_user.role == "super_admin":

        if user_data.role != "agency_admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Super Admin can only create Agency Admin"
            )

        if user_data.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Organization ID is required"
            )

        organization = db.query(Organization).filter(
            Organization.id == user_data.organization_id
        ).first()

        if not organization:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Organization not found"
            )

        organization_id = user_data.organization_id

    # Agency Admin can create employees
    else:

        allowed_roles = [
            "travel_agent",
            "customer",
            "vendor"
        ]

        if user_data.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Agency Admin cannot create this role"
            )

        organization_id = current_user.organization_id

    # Check email
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create user
    new_user = User(
        organization_id=organization_id,
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hash_password(
            user_data.password
        ),
        role=user_data.role,
        is_active=True
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.get(
    "/",
    response_model=list[UserResponse]
)
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("super_admin", "agency_admin")
    )
):
    if current_user.role == "super_admin":
        return db.query(User).all()

    return db.query(User).filter(
        User.organization_id == current_user.organization_id
    ).all()