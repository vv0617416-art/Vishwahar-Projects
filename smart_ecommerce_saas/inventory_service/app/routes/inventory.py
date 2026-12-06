from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_role

from app.models.inventory import Inventory

from app.schemas.inventory import (
    InventoryCreate,
    InventoryUpdate,
    InventoryResponse
)
from app.schemas.inventory import (
    InventoryCreate,
    InventoryUpdate,
    InventoryResponse
)

from app.schemas.stock import (
    StockReservation,
    StockRelease
)

router = APIRouter(
    prefix="/inventory",
    tags=["Inventory Management"]
)


# Create Inventory
@router.post("/", response_model=InventoryResponse)
def create_inventory(
    inventory_data: InventoryCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    existing_inventory = db.query(Inventory).filter(
        Inventory.product_id == inventory_data.product_id
    ).first()

    if existing_inventory:
        raise HTTPException(
            status_code=400,
            detail="Inventory already exists for this product"
        )

    new_inventory = Inventory(
        product_id=inventory_data.product_id,
        seller_id=current_user["id"],
        quantity=inventory_data.quantity,
        reserved_quantity=0
    )

    db.add(new_inventory)
    db.commit()
    db.refresh(new_inventory)

    return new_inventory


# Get All Inventory
@router.get("/", response_model=list[InventoryResponse])
def get_all_inventory(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin"))
):
    return db.query(Inventory).order_by(Inventory.id.desc()).all()


# Get My Inventory
@router.get("/my", response_model=list[InventoryResponse])
def get_my_inventory(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Seller"))
):
    return db.query(Inventory).filter(
        Inventory.seller_id == current_user["id"]
    ).order_by(Inventory.id.desc()).all()


# Get Product Stock
@router.get("/product/{product_id}", response_model=InventoryResponse)
def get_product_stock(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    inventory = db.query(Inventory).filter(
        Inventory.product_id == product_id
    ).first()

    if not inventory:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found for this product"
        )

    return inventory


# Update Stock Quantity
@router.put("/{inventory_id}", response_model=InventoryResponse)
def update_inventory(
    inventory_id: int,
    inventory_data: InventoryUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_role("Admin", "Seller"))
):
    inventory = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not inventory:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    if (
        current_user["role"] == "Seller"
        and inventory.seller_id != current_user["id"]
    ):
        raise HTTPException(
            status_code=403,
            detail="You can update only your own inventory"
        )

    if inventory_data.quantity < inventory.reserved_quantity:
        raise HTTPException(
            status_code=400,
            detail="Quantity cannot be less than reserved stock"
        )

    inventory.quantity = inventory_data.quantity

    db.commit()
    db.refresh(inventory)

    return inventory
# Reserve Stock for Order
@router.post("/reserve")
def reserve_stock(
    reservation_data: StockReservation,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    inventory = db.query(Inventory).filter(
        Inventory.product_id == reservation_data.product_id
    ).with_for_update().first()

    if not inventory:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    available_stock = (
        inventory.quantity - inventory.reserved_quantity
    )

    if available_stock < reservation_data.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock available"
        )

    inventory.reserved_quantity += reservation_data.quantity

    db.commit()
    db.refresh(inventory)

    return {
        "message": "Stock reserved successfully",
        "product_id": inventory.product_id,
        "reserved_quantity": reservation_data.quantity,
        "available_quantity": inventory.available_quantity
    }


# Release Reserved Stock
@router.post("/release")
def release_stock(
    release_data: StockRelease,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    inventory = db.query(Inventory).filter(
        Inventory.product_id == release_data.product_id
    ).with_for_update().first()

    if not inventory:
        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    if inventory.reserved_quantity < release_data.quantity:
        raise HTTPException(
            status_code=400,
            detail="Release quantity exceeds reserved stock"
        )

    inventory.reserved_quantity -= release_data.quantity

    db.commit()
    db.refresh(inventory)

    return {
        "message": "Reserved stock released successfully",
        "product_id": inventory.product_id,
        "released_quantity": release_data.quantity,
        "available_quantity": inventory.available_quantity
    }