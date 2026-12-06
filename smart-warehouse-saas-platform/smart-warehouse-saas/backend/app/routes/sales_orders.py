from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.warehouse import Warehouse
from app.models.sales_order import SalesOrder

from app.schemas.sales_order import (
    SalesOrderCreate,
    SalesOrderUpdate,
    SalesOrderComplete,
    SalesOrderResponse,
)

from app.models.product import Product

from app.core.dependencies import (
    admin_or_sales_executive,
    admin_or_sales_or_warehouse_manager,
)

router = APIRouter(
    prefix="/sales-orders",
    tags=["Sales Orders"],
)




@router.post(
    "",
    response_model=SalesOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_sales_order(
    data: SalesOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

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

    sales_order = SalesOrder(
        organization_id=current_user.organization_id,
        warehouse_id=data.warehouse_id,
        customer_name=data.customer_name,
        total_amount=data.total_amount,
        payment_status="Pending",
        order_status="Pending",
    )

    db.add(sales_order)
    db.commit()
    db.refresh(sales_order)

    return sales_order




@router.get(
    "",
    response_model=List[SalesOrderResponse],
)
def get_sales_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_or_warehouse_manager),
):

    return (
        db.query(SalesOrder)
        .filter(
            SalesOrder.organization_id == current_user.organization_id
        )
        .all()
    )


@router.get(
    "/{sales_order_id}",
    response_model=SalesOrderResponse,
)
def get_sales_order(
    sales_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_or_warehouse_manager),
):

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not sales_order:
        raise HTTPException(
            status_code=404,
            detail="Sales Order not found",
        )

    return sales_order


@router.put(
    "/{sales_order_id}",
    response_model=SalesOrderResponse,
)
def update_sales_order(
    sales_order_id: int,
    data: SalesOrderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not sales_order:
        raise HTTPException(
            status_code=404,
            detail="Sales Order not found",
        )

    update_data = data.model_dump(exclude_unset=True)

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
        setattr(sales_order, key, value)

    db.commit()
    db.refresh(sales_order)

    return sales_order


@router.delete("/{sales_order_id}")
def delete_sales_order(
    sales_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not sales_order:
        raise HTTPException(
            status_code=404,
            detail="Sales Order not found",
        )

    db.delete(sales_order)
    db.commit()

    return {
        "message": "Sales Order deleted successfully"
    }


@router.post("/{sales_order_id}/complete")
def complete_sales_order(
    sales_order_id: int,
    data: SalesOrderComplete,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_or_warehouse_manager),
):

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not sales_order:
        raise HTTPException(
            status_code=404,
            detail="Sales Order not found",
        )

    # Payment validation
    if sales_order.payment_status != "Paid":
        raise HTTPException(
            status_code=400,
            detail="Payment not completed"
        )

    product = (
        db.query(Product)
        .filter(
            Product.id == data.product_id,
            Product.organization_id == current_user.organization_id,
            Product.warehouse_id == sales_order.warehouse_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )


    if product.stock_quantity < data.quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    
    product.stock_quantity -= data.quantity

    sales_order.order_status = "Completed"

    db.commit()

    db.refresh(product)
    db.refresh(sales_order)

    return {
        "message": "Sales Order completed successfully",
        "order_status": sales_order.order_status,
        "product": product.name,
        "remaining_stock": product.stock_quantity,
    }