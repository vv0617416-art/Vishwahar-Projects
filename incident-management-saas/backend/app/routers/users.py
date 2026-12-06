
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.core.security import hash_password

from app.models.team import Team
from app.models.user import User

from app.schemas.user import UserCreate, UserResponse, UserUpdate


router = APIRouter(tags=["Users and Teams"])


def require_user_team(current_user: User) -> int:
    """Return the current user's team or reject team-scoped access."""
    if current_user.team_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must belong to a team to access this resource",
        )

    return current_user.team_id


# ADMIN AND MANAGER: LIST USERS
@router.get("/users", response_model=list[UserResponse])
def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    role: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager")
    ),
):
    query = db.query(User)

    # Admin can view all users.
    # Managers can view users only from their own team.
    if current_user.role != "admin":
        team_id = require_user_team(current_user)
        query = query.filter(User.team_id == team_id)

    if role:
        query = query.filter(User.role == role)

    return (
        query.order_by(User.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )


# ADMIN ONLY: CREATE USER
@router.post(
    "/users",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    existing_user = (
        db.query(User)
        .filter(User.email == payload.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    if payload.team_id is not None:
        team = (
            db.query(Team)
            .filter(Team.id == payload.team_id)
            .first()
        )

        if team is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=payload.role,
        team_id=payload.team_id,
        is_active=True,
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except Exception:
        db.rollback()
        raise


# ADMIN ONLY: UPDATE USER
@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    changes = payload.model_dump(exclude_unset=True)

    allowed_roles = {
        "admin",
        "support_agent",
        "reporter",
        "manager",
    }

    if "role" in changes and changes["role"] not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid user role",
        )

    if changes.get("team_id") is not None:
        team = (
            db.query(Team)
            .filter(Team.id == changes["team_id"])
            .first()
        )

        if team is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Team not found",
            )

    try:
        for field, value in changes.items():
            setattr(user, field, value)

        db.commit()
        db.refresh(user)
        return user
    except Exception:
        db.rollback()
        raise


# ADMIN, MANAGER AND SUPPORT AGENT: LIST TEAMS
@router.get("/teams")
def list_teams(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "manager", "support_agent")
    ),
):
    query = db.query(Team)

    # Admin can view every team.
    # Manager and support agent can view only their own team.
    if current_user.role != "admin":
        team_id = require_user_team(current_user)
        query = query.filter(Team.id == team_id)

    teams = query.order_by(Team.name.asc()).all()

    return [
        {
            "id": team.id,
            "name": team.name,
            "description": team.description,
        }
        for team in teams
    ]


# ADMIN ONLY: CREATE TEAM
@router.post("/teams", status_code=status.HTTP_201_CREATED)
def create_team(
    name: str = Query(min_length=2, max_length=100),
    description: str | None = Query(
        default=None,
        max_length=500,
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    existing = (
        db.query(Team)
        .filter(Team.name == name)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Team name already exists",
        )

    team = Team(
        name=name,
        description=description,
    )

    try:
        db.add(team)
        db.commit()
        db.refresh(team)

        return {
            "id": team.id,
            "name": team.name,
            "description": team.description,
        }
    except Exception:
        db.rollback()
        raise
