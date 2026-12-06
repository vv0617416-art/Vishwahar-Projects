from datetime import datetime
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.user import User
from app.models.production_order import ProductionOrder
from app.models.production_batch import ProductionBatch
from app.models.product import Product
from app.models.quality_inspection import QualityInspection
from app.models.inspection_result import InspectionResult
from app.models.quality_parameter import QualityParameter
from app.models.defect import Defect

from app.services.pdf_service import generate_pdf


router = APIRouter(
    prefix="/reports/pdf",
    tags=["PDF Reports"],
)


REPORT_ROLES = (
    "super_admin",
    "production_manager",
    "quality_manager",
    "inventory_manager",
)


INSPECTION_ROLES = (
    "super_admin",
    "production_manager",
    "quality_manager",
)


def get_batch_for_organization(
    db: Session,
    batch_id: int,
    organization_id: int,
):
    batch = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
            ProductionOrder.organization_id == organization_id,
        )
        .first()
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

    return batch


def pdf_download_response(buffer: BytesIO, filename: str):
    """Return generated PDF bytes as a direct file download."""
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
    )


# ---------------------------------
# 1. Production Batch PDF
# ---------------------------------
@router.get("/batches/{batch_id}")
def batch_pdf(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*REPORT_ROLES)
    ),
):
    batch = get_batch_for_organization(
        db=db,
        batch_id=batch_id,
        organization_id=current_user.organization_id,
    )

    order = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id == batch.production_order_id,
            ProductionOrder.organization_id
            == current_user.organization_id,
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Production order not found",
        )

    product = (
        db.query(Product)
        .filter(
            Product.id == order.product_id,
            Product.organization_id
            == current_user.organization_id,
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    rows = [
        ["Batch Number", batch.batch_number],
        ["Production Order", order.order_number],
        ["Product", product.name],
        ["Planned Quantity", batch.planned_quantity],
        ["Produced Quantity", batch.produced_quantity],
        ["Rejected Quantity", batch.rejected_quantity],
        ["Batch Status", batch.status],
        ["Started At", batch.started_at or "N/A"],
        ["Completed At", batch.completed_at or "N/A"],
    ]

    buffer = generate_pdf(
        title="Production Batch Report",
        headers=["Field", "Value"],
        rows=rows,
    )

    filename = f"production_batch_{batch.id}.pdf"
    return pdf_download_response(buffer, filename)


# ---------------------------------
# 2. Quality Inspection PDF
# ---------------------------------
@router.get("/inspections/{inspection_id}")
def inspection_pdf(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*INSPECTION_ROLES)
    ),
):
    inspection = (
        db.query(QualityInspection)
        .join(
            ProductionBatch,
            QualityInspection.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            QualityInspection.id == inspection_id,
            ProductionOrder.organization_id
            == current_user.organization_id,
        )
        .first()
    )

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found",
        )

    batch = get_batch_for_organization(
        db=db,
        batch_id=inspection.production_batch_id,
        organization_id=current_user.organization_id,
    )

    results = (
        db.query(InspectionResult, QualityParameter)
        .join(
            QualityParameter,
            InspectionResult.parameter_id
            == QualityParameter.id,
        )
        .filter(
            InspectionResult.inspection_id == inspection.id,
            QualityParameter.product_id
            == (
                db.query(ProductionOrder.product_id)
                .filter(
                    ProductionOrder.id
                    == batch.production_order_id,
                    ProductionOrder.organization_id
                    == current_user.organization_id,
                )
                .scalar_subquery()
            ),
        )
        .all()
    )

    rows = [
        ["Inspection ID", inspection.id],
        ["Batch ID", batch.id],
        ["Inspection Type", inspection.inspection_type],
        ["Inspection Status", inspection.status],
        ["Inspector ID", inspection.inspector_id],
        ["Inspected At", inspection.inspected_at or "N/A"],
        ["Remarks", inspection.remarks or "N/A"],
        ["", ""],
        ["Parameter", "Actual Value / Result"],
    ]

    for result, parameter in results:
        rows.append(
            [
                parameter.parameter_name,
                f"{result.actual_value} / {result.result}",
            ]
        )

    buffer = generate_pdf(
        title="Quality Inspection Report",
        headers=["Field", "Value"],
        rows=rows,
    )

    filename = f"inspection_{inspection.id}.pdf"
    return pdf_download_response(buffer, filename)


# ---------------------------------
# 3. Defect Report PDF
# ---------------------------------
@router.get("/defects/{batch_id}")
def defect_pdf(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(*INSPECTION_ROLES)
    ),
):
    batch = get_batch_for_organization(
        db=db,
        batch_id=batch_id,
        organization_id=current_user.organization_id,
    )

    defects = (
        db.query(Defect)
        .filter(
            Defect.production_batch_id == batch.id,
        )
        .order_by(Defect.id)
        .all()
    )

    rows = []

    for defect in defects:
        rows.append(
            [
                defect.id,
                getattr(defect, "type", "N/A"),
                defect.quantity,
                getattr(defect, "description", "N/A"),
                getattr(defect, "image_url", None) or "N/A",
            ]
        )

    buffer = generate_pdf(
        title=f"Defect Report - Batch {batch.batch_number}",
        headers=[
            "Defect ID",
            "Type",
            "Quantity",
            "Description",
            "Image URL",
        ],
        rows=rows,
    )

    filename = f"defects_batch_{batch.id}.pdf"
    return pdf_download_response(buffer, filename)


# ---------------------------------
# 4. Monthly Production PDF
# ---------------------------------
@router.get("/monthly-production")
def monthly_production_pdf(
    year: int,
    month: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "quality_manager",
        )
    ),
):
    if month < 1 or month > 12:
        raise HTTPException(
            status_code=400,
            detail="Month must be between 1 and 12",
        )

    if year < 1:
        raise HTTPException(
            status_code=400,
            detail="Year must be a valid year",
        )

    start_date = datetime(year, month, 1)

    if month == 12:
        end_date = datetime(year + 1, 1, 1)
    else:
        end_date = datetime(year, month + 1, 1)

    batches = (
        db.query(
            ProductionBatch,
            ProductionOrder,
            Product,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .join(
            Product,
            ProductionOrder.product_id == Product.id,
        )
        .filter(
            ProductionOrder.organization_id
            == current_user.organization_id,
            Product.organization_id
            == current_user.organization_id,
            ProductionBatch.completed_at >= start_date,
            ProductionBatch.completed_at < end_date,
        )
        .order_by(ProductionBatch.completed_at)
        .all()
    )

    rows = []

    for batch, order, product in batches:
        rows.append(
            [
                order.order_number,
                batch.batch_number,
                product.name,
                batch.planned_quantity,
                batch.produced_quantity,
                batch.rejected_quantity,
                batch.status,
                batch.completed_at or "N/A",
            ]
        )

    buffer = generate_pdf(
        title=f"Monthly Production Report - {year}-{month:02d}",
        headers=[
            "Order Number",
            "Batch Number",
            "Product",
            "Planned",
            "Produced",
            "Rejected",
            "Status",
            "Completed At",
        ],
        rows=rows,
    )

    filename = f"monthly_production_{year}_{month:02d}.pdf"
    return pdf_download_response(buffer, filename)
