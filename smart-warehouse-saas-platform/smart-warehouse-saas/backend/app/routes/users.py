from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import organization_admin_only
from app.core.security import hash_password
from app.db.database import get_db

from app.models.user import User
from app.models.warehouse import Warehouse

from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse
)


router = APIRouter(
    prefix="/users",
    tags=["Employee Management"]
)



@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def create_employee(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    existing_user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    if data.role == "warehouse_manager":

        if data.warehouse_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Warehouse Manager must be assigned to a warehouse"
            )

        warehouse = (
            db.query(Warehouse)
            .filter(
                Warehouse.id == data.warehouse_id,
                Warehouse.organization_id == current_user.organization_id
            )
            .first()
        )

        if not warehouse:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Warehouse not found in your organization"
            )

    employee = User(
        organization_id=current_user.organization_id,
        warehouse_id=(
            data.warehouse_id
            if data.role == "warehouse_manager"
            else None
        ),
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role
    )

    db.add(employee)
    db.commit()
    db.refresh(employee)

    return employee




@router.get(
    "",
    response_model=List[UserResponse]
)
def get_all_employees(
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    employees = (
        db.query(User)
        .filter(
            User.organization_id == current_user.organization_id
        )
        .all()
    )

    return employees




@router.get(
    "/{user_id}",
    response_model=UserResponse
)
def get_employee(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    employee = (
        db.query(User)
        .filter(
            User.id == user_id,
            User.organization_id == current_user.organization_id
        )
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )

    return employee




@router.put(
    "/{user_id}",
    response_model=UserResponse
)
def update_employee(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    employee = (
        db.query(User)
        .filter(
            User.id == user_id,
            User.organization_id == current_user.organization_id
        )
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    new_role = update_data.get(
        "role",
        employee.role
    )

    new_warehouse_id = update_data.get(
        "warehouse_id",
        employee.warehouse_id
    )

    if new_role == "warehouse_manager":

        if new_warehouse_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Warehouse Manager must be assigned to a warehouse"
            )

        warehouse = (
            db.query(Warehouse)
            .filter(
                Warehouse.id == new_warehouse_id,
                Warehouse.organization_id == current_user.organization_id
            )
            .first()
        )

        if not warehouse:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Warehouse not found in your organization"
            )

    else:
        update_data["warehouse_id"] = None

   
    if "email" in update_data:

        existing_user = (
            db.query(User)
            .filter(
                User.email == update_data["email"],
                User.id != employee.id
            )
            .first()
        )

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )

    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    return employee



@router.delete(
    "/{user_id}",
    status_code=status.HTTP_200_OK
)
def delete_employee(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    employee = (
        db.query(User)
        .filter(
            User.id == user_id,
            User.organization_id == current_user.organization_id
        )
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )

    
    if employee.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account"
        )

    db.delete(employee)
    db.commit()

    return {
        "message": "Employee deleted successfully"
    }