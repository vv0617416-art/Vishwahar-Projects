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
from app.models.supplier import Supplier
from app.models.warehouse import Warehouse
from app.models.purchase_order import PurchaseOrder



from app.schemas.purchase_order import (
    PurchaseOrderCreate,
    PurchaseOrderUpdate,
    PurchaseOrderResponse,
    PurchaseOrderConfirm,
)

from app.models.product import Product

from app.core.dependencies import (
    purchase_order_roles,
    admin_or_supplier,
    purchase_order_receive_roles,
)

from app.services.email_service import (
    send_purchase_order_email,
)

router = APIRouter(
    prefix="/purchase-orders",
    tags=["Purchase Orders"],
)




@router.post(
    "",
    response_model=PurchaseOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_purchase_order(
    data: PurchaseOrderCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_roles),
):

    supplier = (
        db.query(Supplier)
        .filter(
            Supplier.id == data.supplier_id,
            Supplier.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not supplier:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found",
        )

    warehouse = (
        db.query(Warehouse)
        .filter(
            Warehouse.id == data.warehouse_id,
            Warehouse.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not warehouse:
        raise HTTPException(
            status_code=404,
            detail="Warehouse not found",
        )

    purchase_order = PurchaseOrder(
        organization_id=current_user.organization_id,
        supplier_id=data.supplier_id,
        warehouse_id=data.warehouse_id,
        total_amount=data.total_amount,
        status="Draft",
        expected_delivery_date=data.expected_delivery_date,
    )

    db.add(purchase_order)
    db.commit()
    db.refresh(purchase_order)

    background_tasks.add_task(
        send_purchase_order_email,
        supplier.email,
        supplier.supplier_name,
    )

    return purchase_order




@router.get(
    "",
    response_model=List[PurchaseOrderResponse],
)
def get_purchase_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_roles),
):

    return (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.organization_id == current_user.organization_id
        )
        .all()
    )

@router.get(
    "/{purchase_order_id}",
    response_model=PurchaseOrderResponse,
)
def get_purchase_order(
    purchase_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_roles),
):

    purchase_order = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.id == purchase_order_id,
            PurchaseOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase Order not found",
        )

    return purchase_order


@router.put(
    "/{purchase_order_id}",
    response_model=PurchaseOrderResponse,
)
def update_purchase_order(
    purchase_order_id: int,
    data: PurchaseOrderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_roles),
):

    purchase_order = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.id == purchase_order_id,
            PurchaseOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase Order not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    if "supplier_id" in update_data:
        supplier = (
            db.query(Supplier)
            .filter(
                Supplier.id == update_data["supplier_id"],
                Supplier.organization_id == current_user.organization_id,
            )
            .first()
        )

        if not supplier:
            raise HTTPException(
                status_code=404,
                detail="Supplier not found",
            )

    if "warehouse_id" in update_data:
        warehouse = (
            db.query(Warehouse)
            .filter(
                Warehouse.id == update_data["warehouse_id"],
                Warehouse.organization_id == current_user.organization_id,
            )
            .first()
        )

        if not warehouse:
            raise HTTPException(
                status_code=404,
                detail="Warehouse not found",
            )

    for key, value in update_data.items():
        setattr(purchase_order, key, value)

    db.commit()
    db.refresh(purchase_order)

    return purchase_order


@router.delete("/{purchase_order_id}")
def delete_purchase_order(
    purchase_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_roles),
):

    purchase_order = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.id == purchase_order_id,
            PurchaseOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase Order not found",
        )

    db.delete(purchase_order)
    db.commit()

    return {
        "message": "Purchase Order deleted successfully"
    }


@router.post(
    "/{purchase_order_id}/send",
    response_model=PurchaseOrderResponse,
)
def send_purchase_order(
    purchase_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_supplier),
):

    purchase_order = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.id == purchase_order_id,
            PurchaseOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase Order not found",
        )

    if purchase_order.status != "Draft":
        raise HTTPException(
            status_code=400,
            detail="Only draft purchase orders can be marked as sent",
        )

    purchase_order.status = "Sent"

    db.commit()
    db.refresh(purchase_order)

    return purchase_order




@router.post(
    "/{purchase_order_id}/confirm"
)
def confirm_purchase_order(
    purchase_order_id: int,
    data: PurchaseOrderConfirm,
    db: Session = Depends(get_db),
    current_user: User = Depends(purchase_order_receive_roles),
):

    purchase_order = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.id == purchase_order_id,
            PurchaseOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase Order not found",
        )

    if purchase_order.status == "Confirmed":
        raise HTTPException(
            status_code=400,
            detail="Purchase Order already confirmed",
        )

    if purchase_order.status != "Sent":
        raise HTTPException(
            status_code=400,
            detail="Only purchase orders marked as sent by the supplier can be received",
        )

    product = (
        db.query(Product)
        .filter(
            Product.id == data.product_id,
            Product.organization_id == current_user.organization_id,
            Product.warehouse_id == purchase_order.warehouse_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    product.stock_quantity += data.quantity

    purchase_order.status = "Confirmed"

    db.commit()

    db.refresh(product)
    db.refresh(purchase_order)

    return {
        "message": "Purchase Order confirmed successfully",
        "purchase_order_status": purchase_order.status,
        "product": product.name,
        "new_stock": product.stock_quantity,
    }