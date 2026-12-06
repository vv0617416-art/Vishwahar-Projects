from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.product import Product
from app.models.supplier import Supplier
from app.models.purchase_order import PurchaseOrder
from app.models.sales_order import SalesOrder
from app.models.payment import Payment

from app.schemas.dashboard import DashboardResponse

from app.core.dependencies import (
    admin_or_sales_executive,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)




@router.get(
    "",
    response_model=DashboardResponse,
)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

  

    total_products = (
        db.query(Product)
        .filter(
            Product.organization_id == current_user.organization_id
        )
        .count()
    )



    total_suppliers = (
        db.query(Supplier)
        .filter(
            Supplier.organization_id == current_user.organization_id
        )
        .count()
    )

  

    total_purchase_orders = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.organization_id
            == current_user.organization_id
        )
        .count()
    )

  

    total_sales_orders = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.organization_id
            == current_user.organization_id
        )
        .count()
    )

  

    total_payments = (
        db.query(Payment)
        .filter(
            Payment.organization_id
            == current_user.organization_id,
            Payment.payment_status == "Paid",
        )
        .count()
    )

  

    total_revenue = (
        db.query(func.sum(Payment.amount))
        .filter(
            Payment.organization_id
            == current_user.organization_id,
            Payment.payment_status == "Paid",
        )
        .scalar()
    )

    if total_revenue is None:
        total_revenue = 0

  

    low_stock_products = (
        db.query(Product)
        .filter(
            Product.organization_id
            == current_user.organization_id,
            Product.stock_quantity
            <= Product.minimum_stock,
        )
        .count()
    )



    pending_purchase_orders = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.organization_id
            == current_user.organization_id,
            PurchaseOrder.status == "Draft",
        )
        .count()
    )

  

    pending_sales_orders = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.organization_id
            == current_user.organization_id,
            SalesOrder.order_status == "Pending",
        )
        .count()
    )

  

    paid_payments = (
        db.query(Payment)
        .filter(
            Payment.organization_id
            == current_user.organization_id,
            Payment.payment_status == "Paid",
        )
        .count()
    )

   

    failed_payments = (
        db.query(Payment)
        .filter(
            Payment.organization_id
            == current_user.organization_id,
            Payment.payment_status == "Failed",
        )
        .count()
    )

  

    return DashboardResponse(
        total_products=total_products,
        total_suppliers=total_suppliers,
        total_purchase_orders=total_purchase_orders,
        total_sales_orders=total_sales_orders,
        total_payments=total_payments,
        total_revenue=total_revenue,
        low_stock_products=low_stock_products,
        pending_purchase_orders=pending_purchase_orders,
        pending_sales_orders=pending_sales_orders,
        paid_payments=paid_payments,
        failed_payments=failed_payments,
    )