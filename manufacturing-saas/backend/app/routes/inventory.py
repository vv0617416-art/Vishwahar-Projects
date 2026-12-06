from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.inventory_transaction import InventoryTransaction
from app.models.raw_material import RawMaterial
from app.models.user import User


router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"],
)




ALLOWED_ROLES = (
    "super_admin",
    "inventory_manager",
    "production_manager",
)




@router.get("/transactions")
def get_inventory_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    query = (
        db.query(InventoryTransaction)
        .join(
            RawMaterial,
            InventoryTransaction.material_id
            == RawMaterial.id,
        )
    )

    

    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            from fastapi import HTTPException, status

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            RawMaterial.organization_id
            == current_user.organization_id
        )

    transactions = (
        query
        .order_by(
            InventoryTransaction.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": transaction.id,
            "material_id": transaction.material_id,
            "transaction_type": transaction.transaction_type,
            "quantity": float(transaction.quantity),
            "reference_type": transaction.reference_type,
            "reference_id": transaction.reference_id,
            "created_by": transaction.created_by,
            "created_at": transaction.created_at,
        }
        for transaction in transactions
    ]




@router.get("/low-stock")
def get_low_stock_materials(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*ALLOWED_ROLES)
    ),
):
    query = (
        db.query(RawMaterial)
        .filter(
            RawMaterial.is_active.is_(True),
            RawMaterial.current_stock
            <= RawMaterial.minimum_stock,
        )
    )


    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            from fastapi import HTTPException, status

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            RawMaterial.organization_id
            == current_user.organization_id
        )

    materials = (
        query
        .order_by(
            RawMaterial.name.asc()
        )
        .all()
    )

    return [
        {
            "material_id": material.id,
            "name": material.name,
            "material_code": material.material_code,
            "unit": material.unit,
            "current_stock": float(
                material.current_stock
            ),
            "minimum_stock": float(
                material.minimum_stock
            ),
            "shortage_quantity": max(
                0.0,
                float(material.minimum_stock)
                - float(material.current_stock),
            ),
        }
        for material in materials
    ]