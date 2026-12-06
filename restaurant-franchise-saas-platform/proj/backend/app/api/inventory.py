from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db

from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.inventory import Inventory
from app.models.branch import Branch

from app.schemas.inventory import (
    InventoryCreate,
    InventoryUpdate
)

from app.services.email_service import send_email

router = APIRouter(
    prefix="/inventory",
    tags=["Inventory"]
)


@router.post("/create")
def create_inventory(
    inventory: InventoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        [
            "branch_manager",
            "employee"
        ]
    )

    branch = db.query(
        Branch
    ).filter(
        Branch.id == inventory.branch_id
    ).first()

    if not branch:
        raise HTTPException(
            status_code=404,
            detail="Branch not found"
        )

    item = Inventory(
        branch_id=inventory.branch_id,
        item_name=inventory.item_name,
        quantity=inventory.quantity,
        minimum_stock=inventory.minimum_stock
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@router.get("/all")
def get_inventory(
    db: Session = Depends(get_db)
):

    return db.query(
        Inventory
    ).all()


@router.put("/{inventory_id}")
async def update_inventory(
    inventory_id: int,
    data: InventoryUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        [
            "branch_manager",
            "employee"
        ]
    )

    item = db.query(
        Inventory
    ).filter(
        Inventory.id == inventory_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    if data.quantity < 0:
        raise HTTPException(
            status_code=400,
            detail="Inventory cannot go below zero"
        )

    item.quantity = data.quantity

    db.commit()
    db.refresh(item)

    if item.quantity <= item.minimum_stock:

        await send_email(
            "owner@gmail.com",
            "Low Stock Alert",
            f"""
            Low Stock Alert

            Item: {item.item_name}

            Current Stock: {item.quantity}

            Minimum Stock: {item.minimum_stock}
            """
        )

    return item


@router.get("/low-stock")
def low_stock_items(
    db: Session = Depends(get_db)
):

    items = db.query(
        Inventory
    ).all()

    result = []

    for item in items:

        if item.quantity <= item.minimum_stock:
            result.append(item)

    return result