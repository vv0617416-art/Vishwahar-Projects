
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.core.dependencies import require_roles

from app.models.user import User
from app.models.rfq import RFQ
from app.models.quotation import Quotation
from app.models.purchase_order import PurchaseOrder
from app.models.vendor import Vendor


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/analytics")
def get_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "admin",
            "procurement_manager",
            "approver",
        )
    ),
):
    role = str(current_user.role).lower()
    department_id = current_user.department_id

    if role in ("procurement_manager", "approver"):
        if department_id is None:
            raise HTTPException(
                status_code=403,
                detail="You are not assigned to a department",
            )

    # RFQs: Admin sees all; manager and approver
    # see their assigned department only.
    rfq_query = db.query(RFQ)

    if role != "admin":
        rfq_query = rfq_query.filter(
            RFQ.department_id == department_id
        )

    total_rfqs = (
        rfq_query.with_entities(func.count(RFQ.id)).scalar()
        or 0
    )

    published_rfqs = (
        rfq_query.filter(RFQ.status == "PUBLISHED")
        .with_entities(func.count(RFQ.id))
        .scalar()
        or 0
    )

    # Quotations are restricted through their related RFQ.
    quotation_query = db.query(Quotation).join(
        RFQ, Quotation.rfq_id == RFQ.id
    )

    if role != "admin":
        quotation_query = quotation_query.filter(
            RFQ.department_id == department_id
        )

    total_quotations = (
        quotation_query.with_entities(
            func.count(Quotation.id)
        ).scalar()
        or 0
    )

    # Purchase orders are restricted through their related RFQ.
    po_query = db.query(PurchaseOrder).join(
        RFQ, PurchaseOrder.rfq_id == RFQ.id
    )

    if role != "admin":
        po_query = po_query.filter(
            RFQ.department_id == department_id
        )

    total_purchase_orders = (
        po_query.with_entities(
            func.count(PurchaseOrder.id)
        ).scalar()
        or 0
    )

    pending_approvals = (
        po_query.filter(
            PurchaseOrder.status == "PENDING_APPROVAL"
        )
        .with_entities(func.count(PurchaseOrder.id))
        .scalar()
        or 0
    )

    approved_orders = (
        po_query.filter(
            PurchaseOrder.status == "APPROVED"
        )
        .with_entities(func.count(PurchaseOrder.id))
        .scalar()
        or 0
    )

    total_po_value = (
        po_query.filter(
            PurchaseOrder.status.notin_(
                ["REJECTED", "CANCELLED"]
            )
        )
        .with_entities(func.sum(PurchaseOrder.grand_total))
        .scalar()
        or Decimal("0.00")
    )

    # Admin sees all vendors.
    # Manager and approver see vendors who submitted
    # quotations for their department's RFQs.
    if role == "admin":
        total_vendors = (
            db.query(func.count(Vendor.id)).scalar() or 0
        )
    else:
        total_vendors = (
            db.query(func.count(func.distinct(Vendor.id)))
            .join(
                Quotation,
                Quotation.vendor_id == Vendor.id,
            )
            .join(
                RFQ,
                Quotation.rfq_id == RFQ.id,
            )
            .filter(
                RFQ.department_id == department_id
            )
            .scalar()
            or 0
        )

    return {
        "total_rfqs": total_rfqs,
        "published_rfqs": published_rfqs,
        "total_quotations": total_quotations,
        "total_vendors": total_vendors,
        "total_purchase_orders": total_purchase_orders,
        "pending_approvals": pending_approvals,
        "approved_orders": approved_orders,
        "total_po_value": str(total_po_value),
    }
