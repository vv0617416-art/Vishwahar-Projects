from sqlalchemy.orm import Session

from fastapi import APIRouter, Depends, HTTPException

from app.db.database import get_db

from app.models.user import User
from app.models.hospital import Hospital

from app.schemas.user import (
    UserRegister,
    UserUpdate,
    UserResponse
)

from app.core.security import hash_password
from app.core.deps import get_current_user

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)
@router.post(
    "/",
    response_model=UserResponse
)
def create_user(
    user: UserRegister,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Super Admin -> Hospital Admin மட்டும்
    if current_user.role == "Super Admin":

        if user.role != "Hospital Admin":
            raise HTTPException(
                status_code=403,
                detail="Super Admin can create only Hospital Admin"
            )

    # Hospital Admin -> Hospital Staff மட்டும்
    elif current_user.role == "Hospital Admin":

        allowed_roles = [
            "Doctor",
            "Receptionist",
            "Lab Technician",
            "Pharmacist",
            "Patient"
        ]

        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="Hospital Admin can create only hospital staff"
            )

        if user.hospital_id != current_user.hospital_id:
            raise HTTPException(
                status_code=403,
                detail="You can create users only for your hospital"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to create users"
        )

    hospital = db.query(Hospital).filter(
        Hospital.id == user.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    new_user = User(
        hospital_id=user.hospital_id,
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
        role=user.role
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
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role == "Super Admin":
        return db.query(User).all()

    elif current_user.role == "Hospital Admin":
        return db.query(User).filter(
            User.hospital_id == current_user.hospital_id
        ).all()

    raise HTTPException(
        status_code=403,
        detail="You are not authorized to view users"
    )
@router.get(
    "/{user_id}",
    response_model=UserResponse
)
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if current_user.role == "Super Admin":
        return user

    if current_user.role == "Hospital Admin":

        if user.hospital_id != current_user.hospital_id:
            raise HTTPException(
                status_code=403,
                detail="You can view users only from your hospital"
            )

        return user

    raise HTTPException(
        status_code=403,
        detail="You are not authorized to view user details"
    )
@router.put(
    "/{user_id}",
    response_model=UserResponse
)
def update_user(
    user_id: int,
    user: UserUpdate,
    current_user: User = Depends(get_current_user),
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

    hospital = db.query(Hospital).filter(
        Hospital.id == user.hospital_id
    ).first()

    if not hospital:
        raise HTTPException(
            status_code=404,
            detail="Hospital not found"
        )

    existing_email = db.query(User).filter(
        User.email == user.email,
        User.id != user_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    if current_user.role == "Super Admin":

        if db_user.role != "Hospital Admin":
            raise HTTPException(
                status_code=403,
                detail="Super Admin can update only Hospital Admin"
            )

    elif current_user.role == "Hospital Admin":

        allowed_roles = [
            "Doctor",
            "Receptionist",
            "Lab Technician",
            "Pharmacist",
            "Patient"
        ]

        if db_user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You can update only hospital staff"
            )

        if db_user.hospital_id != current_user.hospital_id:
            raise HTTPException(
                status_code=403,
                detail="You can update users only from your hospital"
            )

        if user.hospital_id != current_user.hospital_id:
            raise HTTPException(
                status_code=403,
                detail="Hospital cannot be changed"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to update users"
        )

    db_user.hospital_id = user.hospital_id
    db_user.full_name = user.full_name
    db_user.email = user.email
    db_user.role = user.role

    db.commit()
    db.refresh(db_user)

    return db_user
@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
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

    # Prevent self delete
    if db_user.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own account"
        )

    if current_user.role == "Super Admin":

        if db_user.role != "Hospital Admin":
            raise HTTPException(
                status_code=403,
                detail="Super Admin can delete only Hospital Admin"
            )

    elif current_user.role == "Hospital Admin":

        allowed_roles = [
            "Doctor",
            "Receptionist",
            "Lab Technician",
            "Pharmacist",
            "Patient"
        ]

        if db_user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You can delete only hospital staff"
            )

        if db_user.hospital_id != current_user.hospital_id:
            raise HTTPException(
                status_code=403,
                detail="You can delete users only from your hospital"
            )

    else:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to delete users"
        )

    db.delete(db_user)
    db.commit()

    return {
        "message": "User deleted successfully"
    }