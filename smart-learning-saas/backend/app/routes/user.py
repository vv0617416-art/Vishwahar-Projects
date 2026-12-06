from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.core.security import hash_password

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


# =====================================================
# Get All Users
# =====================================================

@router.get("/", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()


# =====================================================
# Get User By ID
# =====================================================

@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user


# =====================================================
# Create User
# =====================================================

@router.post("/", response_model=UserResponse)
def create_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    new_user = User(
        organization_id=user.organization_id,
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
        role=user.role,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# =====================================================
# Update User
# =====================================================

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user: UserUpdate,
    db: Session = Depends(get_db)
):

    db_user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.organization_id is not None:
        db_user.organization_id = user.organization_id

    if user.full_name is not None:
        db_user.full_name = user.full_name

    if user.email is not None:
        db_user.email = user.email

    if user.role is not None:
        db_user.role = user.role

    if user.password is not None:
        db_user.hashed_password = hash_password(user.password)

    db.commit()
    db.refresh(db_user)

    return db_user


# =====================================================
# Delete User
# =====================================================

@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db)
):

    db_user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    db.delete(db_user)
    db.commit()

    return {
        "message": "User deleted successfully"
    }


# =====================================================
# Get Instructors
# =====================================================

@router.get("/instructors/list", response_model=list[UserResponse])
def get_instructors(
    db: Session = Depends(get_db)
):
    return db.query(User).filter(
        User.role == "instructor"
    ).all()


# =====================================================
# Get Students
# =====================================================

@router.get("/students/list", response_model=list[UserResponse])
def get_students(
    db: Session = Depends(get_db)
):
    return db.query(User).filter(
        User.role == "student"
    ).all()