from decimal import Decimal

from pydantic import BaseModel


class DashboardResponse(BaseModel):
    total_products: int

    total_suppliers: int

    total_purchase_orders: int

    total_sales_orders: int

    total_payments: int

    total_revenue: Decimal

    low_stock_products: int

    pending_purchase_orders: int

    pending_sales_orders: int

    paid_payments: int

    failed_payments: int