from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.warehouse import Warehouse

from app.schemas.warehouse import (
    WarehouseCreate,
    WarehouseUpdate,
    WarehouseResponse
)

from app.core.dependencies import (
    get_current_user,
    organization_admin_only,
    admin_or_warehouse_manager,
    ensure_warehouse_access
)


router = APIRouter(
    prefix="/warehouses",
    tags=["Warehouses"]
)




@router.post(
    "",
    response_model=WarehouseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_warehouse(
    data: WarehouseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    warehouse = Warehouse(
        organization_id=current_user.organization_id,
        warehouse_name=data.warehouse_name,
        address=data.address
    )

    db.add(warehouse)
    db.commit()
    db.refresh(warehouse)

    return warehouse




@router.get(
    "",
    response_model=List[WarehouseResponse]
)
def get_warehouses(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager)
):

    query = db.query(Warehouse).filter(
        Warehouse.organization_id == current_user.organization_id
    )

    if current_user.role == "warehouse_manager":

        if current_user.warehouse_id is None:
            return []

        query = query.filter(
            Warehouse.id == current_user.warehouse_id
        )

    return query.all()




@router.get(
    "/{warehouse_id}",
    response_model=WarehouseResponse
)
def get_warehouse(
    warehouse_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager)
):

    warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == warehouse_id,
            Warehouse.organization_id == current_user.organization_id
        )
        .first()
    )

    if not warehouse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Warehouse not found"
        )

    ensure_warehouse_access(
        warehouse.id,
        current_user
    )

    return warehouse




@router.put(
    "/{warehouse_id}",
    response_model=WarehouseResponse
)
def update_warehouse(
    warehouse_id: int,
    data: WarehouseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == warehouse_id,
            Warehouse.organization_id == current_user.organization_id
        )
        .first()
    )

    if not warehouse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Warehouse not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(warehouse, field, value)

    db.commit()
    db.refresh(warehouse)

    return warehouse




@router.delete(
    "/{warehouse_id}",
    status_code=status.HTTP_200_OK
)
def delete_warehouse(
    warehouse_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == warehouse_id,
            Warehouse.organization_id == current_user.organization_id
        )
        .first()
    )

    if not warehouse:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Warehouse not found"
        )

    db.delete(warehouse)
    db.commit()

    return {
        "message": "Warehouse deleted successfully"
    }