from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.supplier import Supplier

from app.schemas.supplier import (
    SupplierCreate,
    SupplierUpdate,
    SupplierResponse
)

from app.core.dependencies import organization_admin_only


router = APIRouter(
    prefix="/suppliers",
    tags=["Suppliers"]
)




@router.post(
    "",
    response_model=SupplierResponse,
    status_code=status.HTTP_201_CREATED
)
def create_supplier(
    data: SupplierCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    existing_supplier = (
        db.query(Supplier)
        .filter(
            Supplier.email == data.email,
            Supplier.organization_id == current_user.organization_id
        )
        .first()
    )

    if existing_supplier:
        raise HTTPException(
            status_code=400,
            detail="Supplier email already exists"
        )

    supplier = Supplier(
        organization_id=current_user.organization_id,
        supplier_name=data.supplier_name,
        email=data.email,
        phone=data.phone
    )

    db.add(supplier)
    db.commit()
    db.refresh(supplier)

    return supplier




@router.get(
    "",
    response_model=List[SupplierResponse]
)
def get_suppliers(
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    return (
        db.query(Supplier)
        .filter(
            Supplier.organization_id == current_user.organization_id
        )
        .all()
    )




@router.get(
    "/{supplier_id}",
    response_model=SupplierResponse
)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    supplier = (
        db.query(Supplier)
        .filter(
            Supplier.id == supplier_id,
            Supplier.organization_id == current_user.organization_id
        )
        .first()
    )

    if not supplier:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    return supplier



@router.put(
    "/{supplier_id}",
    response_model=SupplierResponse
)
def update_supplier(
    supplier_id: int,
    data: SupplierUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    supplier = (
        db.query(Supplier)
        .filter(
            Supplier.id == supplier_id,
            Supplier.organization_id == current_user.organization_id
        )
        .first()
    )

    if not supplier:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    if "email" in update_data:

        existing_supplier = (
            db.query(Supplier)
            .filter(
                Supplier.email == update_data["email"],
                Supplier.organization_id == current_user.organization_id,
                Supplier.id != supplier.id
            )
            .first()
        )

        if existing_supplier:
            raise HTTPException(
                status_code=400,
                detail="Supplier email already exists"
            )

    for field, value in update_data.items():
        setattr(supplier, field, value)

    db.commit()
    db.refresh(supplier)

    return supplier




@router.delete(
    "/{supplier_id}",
    status_code=status.HTTP_200_OK
)
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(organization_admin_only)
):

    supplier = (
        db.query(Supplier)
        .filter(
            Supplier.id == supplier_id,
            Supplier.organization_id == current_user.organization_id
        )
        .first()
    )

    if not supplier:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found"
        )

    db.delete(supplier)
    db.commit()

    return {
        "message": "Supplier deleted successfully"
    }