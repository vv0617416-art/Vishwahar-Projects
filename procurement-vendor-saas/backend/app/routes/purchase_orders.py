from uuid import uuid4
from decimal import Decimal
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.models.vendor import Vendor
from app.models.rfq import RFQ
from app.models.quotation import Quotation
from app.models.evaluation_score import EvaluationScore
from app.models.purchase_order import PurchaseOrder
from app.models.purchase_order_item import PurchaseOrderItem
from app.models.approval_history import ApprovalHistory
from app.models.audit_log import AuditLog
from app.schemas.purchase_order import (
    PurchaseOrderCreate,
    PurchaseOrderDecision,
    PurchaseOrderResponse,
)
from app.services.email_service import send_email
from app.services.webhook_service import send_po_status_webhook
from app.services.notification_service import create_notification
from io import BytesIO
from fastapi.responses import StreamingResponse
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
logger = logging.getLogger(__name__)
router = APIRouter(
    prefix="/purchase-orders",
    tags=["Purchase Orders"],
)


def _scope_purchase_orders_by_department(query, current_user: User):
    """
    Admins can access all purchase orders.
    Procurement managers and approvers can access only POs whose RFQ
    belongs to their assigned department.
    Vendors are scoped separately to their own vendor profile.
    """
    role = str(current_user.role).lower()
    if role in {"procurement_manager", "approver"}:
        if current_user.department_id is None:
            return query.filter(PurchaseOrder.id == -1)
        query = query.join(RFQ, PurchaseOrder.rfq_id == RFQ.id)
        query = query.filter(RFQ.department_id == current_user.department_id)
    return query
@router.post(
    "/",
    response_model=PurchaseOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_purchase_order(
    data: PurchaseOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("procurement_manager")
    ),
):
    quotation = (
        db.query(Quotation)
        .filter(Quotation.id == data.quotation_id)
        .first()
    )
    if not quotation:
        raise HTTPException(
            status_code=404,
            detail="Quotation not found",
        )
    evaluation = (
        db.query(EvaluationScore)
        .filter(
            EvaluationScore.quotation_id == quotation.id
        )
        .first()
    )
    if not evaluation or evaluation.decision != "RECOMMENDED":
        raise HTTPException(
            status_code=409,
            detail="Only recommended quotations can become purchase orders",
        )
    existing_po = (
        db.query(PurchaseOrder)
        .filter(
            PurchaseOrder.quotation_id == quotation.id
        )
        .first()
    )
    if existing_po:
        raise HTTPException(
            status_code=409,
            detail="A purchase order already exists for this quotation",
        )
    rfq = (
        db.query(RFQ)
        .filter(RFQ.id == quotation.rfq_id)
        .first()
    )
    if not rfq:
        raise HTTPException(
            status_code=404,
            detail="RFQ not found",
        )
    if (
        str(current_user.role).lower() == "procurement_manager"
        and (
            current_user.department_id is None
            or rfq.department_id != current_user.department_id
        )
    ):
        raise HTTPException(
            status_code=403,
            detail="You can create purchase orders only for your department's RFQs",
        )
    rfq_items = {
        item.id: item
        for item in rfq.items
    }
    subtotal = Decimal("0.00")
    tax_amount = Decimal("0.00")
    po_items = []
    # Calculate totals and prepare PO item details
    for quote_item in quotation.items:
        rfq_item = rfq_items.get(
            quote_item.rfq_item_id
        )
        if not rfq_item:
            raise HTTPException(
                status_code=409,
                detail="Quotation contains an invalid RFQ item",
            )
        quantity = Decimal(str(rfq_item.quantity))
        unit_price = Decimal(str(quote_item.unit_price))
        tax_rate = Decimal(str(quote_item.tax_rate))
        line_subtotal = (
            quantity * unit_price
        ).quantize(Decimal("0.01"))
        line_tax = (
            line_subtotal
            * tax_rate
            / Decimal("100")
        ).quantize(Decimal("0.01"))
        line_total = line_subtotal + line_tax
        subtotal += line_subtotal
        tax_amount += line_tax
        po_items.append(
            PurchaseOrderItem(
                rfq_item_id=rfq_item.id,
                item_name=rfq_item.item_name,
                quantity=quantity,
                unit=rfq_item.unit,
                unit_price=unit_price,
                tax_rate=tax_rate,
                subtotal=line_subtotal,
                tax_amount=line_tax,
                total_amount=line_total,
            )
        )
    if not po_items:
        raise HTTPException(
            status_code=409,
            detail="Cannot create a purchase order without items",
        )
    grand_total = subtotal + tax_amount
    purchase_order = PurchaseOrder(
        po_number=f"PO-{uuid4().hex[:12].upper()}",
        rfq_id=quotation.rfq_id,
        quotation_id=quotation.id,
        vendor_id=quotation.vendor_id,
        created_by=current_user.id,
        subtotal=subtotal,
        tax_amount=tax_amount,
        grand_total=grand_total,
        status="PENDING_APPROVAL",
    )
    # Attach items before saving the purchase order
    purchase_order.items.extend(po_items)
    try:
        db.add(purchase_order)
        db.flush()
        audit_log = AuditLog(
            user_id=current_user.id,
            action="CREATE",
            entity_type="PURCHASE_ORDER",
            entity_id=purchase_order.id,
            details={
                "po_number": purchase_order.po_number,
                "status": purchase_order.status,
                "quotation_id": quotation.id,
                "grand_total": str(grand_total),
                "item_count": len(po_items),
            },
        )
        db.add(audit_log)
        db.commit()
        db.refresh(purchase_order)
    except Exception:
        db.rollback()
        logger.exception("Failed to create purchase order")
        raise
    return purchase_order
@router.get(
    "/",
    response_model=list[PurchaseOrderResponse],
)
def list_purchase_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "admin",
            "procurement_manager",
            "approver",
            "vendor",
        )
    ),
):
    query = db.query(PurchaseOrder)
    query = _scope_purchase_orders_by_department(query, current_user)
    if str(current_user.role).lower() == "vendor":
        vendor = (
            db.query(Vendor)
            .filter(Vendor.user_id == current_user.id)
            .first()
        )
        if not vendor:
            raise HTTPException(
                status_code=404,
                detail="Vendor profile not found",
            )
        query = query.filter(PurchaseOrder.vendor_id == vendor.id)
    return query.order_by(PurchaseOrder.id.desc()).all()
@router.get(
    "/{po_id}",
    response_model=PurchaseOrderResponse,
)
def get_purchase_order(
    po_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "admin",
            "procurement_manager",
            "approver",
            "vendor",
        )
    ),
):
    query = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id)
    query = _scope_purchase_orders_by_department(query, current_user)
    if str(current_user.role).lower() == "vendor":
        vendor = (
            db.query(Vendor)
            .filter(Vendor.user_id == current_user.id)
            .first()
        )
        if not vendor:
            raise HTTPException(
                status_code=404,
                detail="Vendor profile not found",
            )
        query = query.filter(PurchaseOrder.vendor_id == vendor.id)
    purchase_order = query.first()
    if not purchase_order:
        # Also hides whether another vendor's PO exists.
        raise HTTPException(
            status_code=404,
            detail="Purchase order not found",
        )
    return purchase_order
@router.patch(
    "/{po_id}/decision",
    response_model=PurchaseOrderResponse,
)
async def decide_purchase_order(
    po_id: int,
    data: PurchaseOrderDecision,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("approver")
    ),
):
    purchase_order = (
        db.query(PurchaseOrder)
        .filter(PurchaseOrder.id == po_id)
        .first()
    )
    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase order not found",
        )
    rfq = db.query(RFQ).filter(RFQ.id == purchase_order.rfq_id).first()
    if (
        not rfq
        or current_user.department_id is None
        or rfq.department_id != current_user.department_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can approve or reject purchase orders only in your department",
        )
    if purchase_order.status != "PENDING_APPROVAL":
        raise HTTPException(
            status_code=409,
            detail="This purchase order has already been processed",
        )
    if purchase_order.created_by == current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot approve your own purchase order",
        )
    if data.decision not in {"APPROVED", "REJECTED"}:
        raise HTTPException(
            status_code=422,
            detail="Decision must be APPROVED or REJECTED",
        )
    previous_status = purchase_order.status
    try:
        purchase_order.status = data.decision
        purchase_order.approved_by = current_user.id
        purchase_order.approval_comments = data.approval_comments
        db.add(
            ApprovalHistory(
                purchase_order_id=purchase_order.id,
                approver_id=current_user.id,
                previous_status=previous_status,
                new_status=data.decision,
                comments=data.approval_comments,
            )
        )
        db.add(
            AuditLog(
                user_id=current_user.id,
                action=data.decision,
                entity_type="PURCHASE_ORDER",
                entity_id=purchase_order.id,
                details={
                    "po_number": purchase_order.po_number,
                    "previous_status": previous_status,
                    "new_status": data.decision,
                    "approval_comments": data.approval_comments,
                },
            )
        )
        db.commit()
        db.refresh(purchase_order)
    except Exception:
        db.rollback()
        logger.exception(
            "Failed to process purchase order decision"
        )
        raise
    # Send webhook after the decision is committed
    try:
        await send_po_status_webhook(
            po_id=purchase_order.id,
            po_number=purchase_order.po_number,
            status=purchase_order.status,
            approved_by=current_user.id,
        )
    except Exception:
        logger.exception(
            "Webhook failed for PO %s",
            purchase_order.id,
        )
    vendor_user = (
        db.query(User)
        .join(Vendor, Vendor.user_id == User.id)
        .filter(Vendor.id == purchase_order.vendor_id)
        .first()
    )
    if vendor_user:
        # Save the vendor notification
        try:
            create_notification(
                db=db,
                user_id=vendor_user.id,
                title=f"Purchase Order {purchase_order.status}",
                message=(
                    f"Purchase order {purchase_order.po_number} "
                    f"has been "
                    f"{purchase_order.status.lower().replace('_', ' ')}."
                ),
                notification_type="PURCHASE_ORDER_STATUS",
                related_entity_type="PURCHASE_ORDER",
                related_entity_id=purchase_order.id,
            )
            db.commit()
        except Exception:
            db.rollback()
            logger.exception(
                "Failed to save notification for PO %s",
                purchase_order.id,
            )
        # Email the vendor
        if vendor_user.email:
            subject = (
                f"Purchase Order {purchase_order.po_number}: "
                f"{purchase_order.status}"
            )
            body = (
                f"Hello {vendor_user.full_name},\n\n"
                f"Your purchase order {purchase_order.po_number} "
                f"has been "
                f"{purchase_order.status.lower().replace('_', ' ')}.\n"
                f"Total amount: {purchase_order.grand_total}\n"
                f"Comments: "
                f"{purchase_order.approval_comments or 'No comments provided.'}\n\n"
                "Regards,\n"
                "Procurement Team"
            )
            try:
                await send_email(
                    to_email=vendor_user.email,
                    subject=subject,
                    body=body,
                )
            except Exception:
                logger.exception(
                    "Failed to send PO email to vendor %s",
                    vendor_user.id,
                )
    return purchase_order
@router.get("/{po_id}/pdf")
def download_purchase_order_pdf(
    po_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "admin",
            "procurement_manager",
            "approver",
            "vendor",
        )
    ),
):
    query = db.query(PurchaseOrder).filter(PurchaseOrder.id == po_id)
    query = _scope_purchase_orders_by_department(query, current_user)
    if str(current_user.role).lower() == "vendor":
        vendor = (
            db.query(Vendor)
            .filter(Vendor.user_id == current_user.id)
            .first()
        )
        if not vendor:
            raise HTTPException(
                status_code=404,
                detail="Vendor profile not found",
            )
        query = query.filter(PurchaseOrder.vendor_id == vendor.id)
    purchase_order = query.first()
    if not purchase_order:
        raise HTTPException(
            status_code=404,
            detail="Purchase order not found",
        )
    buffer = BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
    )
    styles = getSampleStyleSheet()
    story = []
    story.append(
        Paragraph(
            "PURCHASE ORDER",
            styles["Title"],
        )
    )
    story.append(Spacer(1, 8 * mm))
    details = [
        ["PO Number", purchase_order.po_number],
        ["RFQ ID", str(purchase_order.rfq_id)],
        ["Quotation ID", str(purchase_order.quotation_id)],
        ["Vendor ID", str(purchase_order.vendor_id)],
        ["Status", purchase_order.status],
        [
            "Created Date",
            purchase_order.created_at.strftime("%d-%m-%Y %H:%M")
            if purchase_order.created_at
            else "-",
        ],
    ]
    details_table = Table(
        details,
        colWidths=[45 * mm, 115 * mm],
    )
    details_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.whitesmoke),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.black),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
                ("PADDING", (0, 0), (-1, -1), 7),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    story.append(details_table)
    story.append(Spacer(1, 8 * mm))
    story.append(
        Paragraph(
            "Purchase Order Items",
            styles["Heading2"],
        )
    )
    story.append(Spacer(1, 3 * mm))
    item_rows = [
        [
            "Item",
            "Qty",
            "Unit",
            "Unit Price",
            "Tax %",
            "Subtotal",
            "Tax",
            "Total",
        ]
    ]
    for item in purchase_order.items:
        item_rows.append(
            [
                Paragraph(str(item.item_name), styles["BodyText"]),
                str(item.quantity),
                str(item.unit),
                f"{item.unit_price:,.2f}",
                f"{item.tax_rate}%",
                f"{item.subtotal:,.2f}",
                f"{item.tax_amount:,.2f}",
                f"{item.total_amount:,.2f}",
            ]
        )
    items_table = Table(
        item_rows,
        colWidths=[
            28 * mm,
            13 * mm,
            13 * mm,
            23 * mm,
            14 * mm,
            23 * mm,
            19 * mm,
            23 * mm,
        ],
        repeatRows=1,
    )
    items_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1D4ED8")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 7),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
                ("PADDING", (0, 0), (-1, -1), 5),
                (
                    "ROWBACKGROUNDS",
                    (0, 1),
                    (-1, -1),
                    [colors.white, colors.whitesmoke],
                ),
            ]
        )
    )
    story.append(items_table)
    story.append(Spacer(1, 8 * mm))
    totals = [
        ["Subtotal", f"{purchase_order.subtotal:,.2f}"],
        ["Tax Amount", f"{purchase_order.tax_amount:,.2f}"],
        ["Grand Total", f"{purchase_order.grand_total:,.2f}"],
    ]
    totals_table = Table(
        totals,
        colWidths=[45 * mm, 45 * mm],
        hAlign="RIGHT",
    )
    totals_table.setStyle(
        TableStyle(
            [
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
                ("FONTNAME", (0, 2), (-1, 2), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("LINEABOVE", (0, 2), (-1, 2), 1, colors.black),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(totals_table)
    if purchase_order.approval_comments:
        story.append(Spacer(1, 8 * mm))
        story.append(
            Paragraph(
                "Approval Comments",
                styles["Heading3"],
            )
        )
        story.append(
            Paragraph(
                purchase_order.approval_comments,
                styles["BodyText"],
            )
        )
    document.build(story)
    buffer.seek(0)
    filename = f"{purchase_order.po_number}.pdf"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
    )
