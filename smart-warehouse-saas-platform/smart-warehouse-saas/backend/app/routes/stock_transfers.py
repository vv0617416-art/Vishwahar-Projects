from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    BackgroundTasks,
)
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.models.stock_transfer import StockTransfer


from app.schemas.stock_transfer import (
    StockTransferCreate,
    StockTransferUpdate,
    StockTransferApprove,
    StockTransferDispatch,
    StockTransferReceive,
    StockTransferResponse,
)
from app.core.dependencies import (
    admin_or_warehouse_manager,
)

from app.services.email_service import (
    send_stock_transfer_email,
)

router = APIRouter(
    prefix="/stock-transfers",
    tags=["Stock Transfers"],
)




@router.post(
    "",
    response_model=StockTransferResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_stock_transfer(
    data: StockTransferCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    if data.from_warehouse == data.to_warehouse:
        raise HTTPException(
            status_code=400,
            detail="Source and destination warehouse cannot be the same",
        )

    from_warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == data.from_warehouse,
            Warehouse.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not from_warehouse:
        raise HTTPException(
            status_code=404,
            detail="Source warehouse not found",
        )

    to_warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == data.to_warehouse,
            Warehouse.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not to_warehouse:
        raise HTTPException(
            status_code=404,
            detail="Destination warehouse not found",
        )

    product = (
        db.query(Product)
        .filter(
            Product.id == data.product_id,
            Product.organization_id == current_user.organization_id,
            Product.warehouse_id == data.from_warehouse,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    transfer = StockTransfer(
        organization_id=current_user.organization_id,
        from_warehouse=data.from_warehouse,
        to_warehouse=data.to_warehouse,
        product_id=data.product_id,
        quantity=data.quantity,
        status="Requested",
    )

    db.add(transfer)
    db.commit()
    db.refresh(transfer)

    return transfer




@router.get(
    "",
    response_model=List[StockTransferResponse],
)
def get_stock_transfers(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    return (
        db.query(StockTransfer)
        .filter(
            StockTransfer.organization_id == current_user.organization_id
        )
        .all()
    )


@router.get(
    "/{transfer_id}",
    response_model=StockTransferResponse,
)
def get_stock_transfer(
    transfer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    return transfer


@router.put(
    "/{transfer_id}",
    response_model=StockTransferResponse,
)
def update_stock_transfer(
    transfer_id: int,
    data: StockTransferUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(transfer, key, value)

    db.commit()
    db.refresh(transfer)

    return transfer


@router.delete("/{transfer_id}")
def delete_stock_transfer(
    transfer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    db.delete(transfer)
    db.commit()

    return {
        "message": "Stock Transfer deleted successfully"
    }


@router.post(
    "/{transfer_id}/approve",
    response_model=StockTransferResponse,
)
def approve_stock_transfer(
    transfer_id: int,
    data: StockTransferApprove,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    if transfer.status != "Requested":
        raise HTTPException(
            status_code=400,
            detail="Only requested transfers can be approved",
        )

    transfer.status = "Approved"

    db.commit()
    db.refresh(transfer)

    return transfer


@router.post(
    "/{transfer_id}/dispatch",
    response_model=StockTransferResponse,
)
def dispatch_stock_transfer(
    transfer_id: int,
    data: StockTransferDispatch,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    if transfer.status != "Approved":
        raise HTTPException(
            status_code=400,
            detail="Only approved transfers can be dispatched",
        )

    product = (
        db.query(Product)
        .filter(
            Product.id == transfer.product_id,
            Product.organization_id == current_user.organization_id,
            Product.warehouse_id == transfer.from_warehouse,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found in source warehouse",
        )

    if product.stock_quantity < transfer.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock for transfer",
        )

    
    product.stock_quantity -= transfer.quantity

    transfer.status = "Dispatched"

    db.commit()
    db.refresh(product)
    db.refresh(transfer)

    return transfer


@router.post(
    "/{transfer_id}/receive",
    response_model=StockTransferResponse,
)
def receive_stock_transfer(
    transfer_id: int,
    data: StockTransferReceive,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_warehouse_manager),
):

    transfer = (
        db.query(StockTransfer)
        .filter(
            StockTransfer.id == transfer_id,
            StockTransfer.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not transfer:
        raise HTTPException(
            status_code=404,
            detail="Stock Transfer not found",
        )

    if transfer.status != "Dispatched":
        raise HTTPException(
            status_code=400,
            detail="Only dispatched transfers can be received",
        )

    destination_product = (
        db.query(Product)
        .filter(
            Product.organization_id == current_user.organization_id,
            Product.warehouse_id == transfer.to_warehouse,
            Product.sku == (
                db.query(Product)
                .filter(Product.id == transfer.product_id)
                .first()
                .sku
            ),
        )
        .first()
    )

    if destination_product:
        destination_product.stock_quantity += transfer.quantity
    else:
        source_product = (
            db.query(Product)
            .filter(Product.id == transfer.product_id)
            .first()
        )

        destination_product = Product(
            organization_id=current_user.organization_id,
            warehouse_id=transfer.to_warehouse,
            name=source_product.name,
            sku=source_product.sku,
            barcode=source_product.barcode,
            qr_code=source_product.qr_code,
            description=source_product.description,
            price=source_product.price,
            stock_quantity=transfer.quantity,
            minimum_stock=source_product.minimum_stock,
            image_url=source_product.image_url,
        )

        db.add(destination_product)

    transfer.status = "Received"

    destination_warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == transfer.to_warehouse,
            Warehouse.organization_id == current_user.organization_id,
        )
        .first()
    )

    db.commit()
    db.refresh(transfer)

    background_tasks.add_task(
        send_stock_transfer_email,
        current_user.email,
        destination_warehouse.warehouse_name,
    )

    return transfer