from datetime import datetime, timezone

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status

from sqlalchemy.exc import IntegrityError

from sqlalchemy.orm import Session, selectinload

from pydantic import BaseModel, Field

from app.db.database import get_db

from app.core.dependencies import get_current_user, require_roles

from app.models.quotation import Quotation, QuotationItem

from app.models.rfq import RFQ

from app.models.rfq_item import RFQItem

from app.models.user import User

from app.services.email_service import send_email

from app.services.storage_service import upload_document

from app.models.evaluation_score import EvaluationScore

from app.schemas.quotation import (

    QuotationCreate,

    QuotationResponse,

)

from pathlib import Path

from uuid import uuid4

from fastapi import File, UploadFile

router = APIRouter(prefix="/rfqs", tags=["Quotations"])

def to_utc(value: datetime) -> datetime:

    if value.tzinfo is None:

        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)





def ensure_rfq_department_access(rfq: RFQ, current_user: User) -> None:

    """Restrict internal users to RFQs in their assigned department."""

    if str(current_user.role).lower() == "admin":

        return



    if str(current_user.role).lower() in {"procurement_manager", "approver"}:

        if (

            current_user.department_id is None

            or rfq.department_id != current_user.department_id

        ):

            raise HTTPException(

                status_code=403,

                detail="You can only access RFQs in your assigned department",

            )

@router.post(

    "/{rfq_id}/quotations",

    response_model=QuotationResponse,

    status_code=status.HTTP_201_CREATED,

)

async def submit_quotation(

    rfq_id: int,

    data: QuotationCreate,

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user),

):

    if str(current_user.role).lower() != "vendor":

        raise HTTPException(

            status_code=403,

            detail="Only vendors can submit quotations",

        )

    vendor = current_user.vendor_profile

    if not vendor or vendor.verification_status != "verified":

        raise HTTPException(

            status_code=403,

            detail="Vendor verification is required",

        )

    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()

    if not rfq:

        raise HTTPException(status_code=404, detail="RFQ not found")

    if rfq.status != "PUBLISHED":

        raise HTTPException(

            status_code=409,

            detail="Quotations can only be submitted for published RFQs",

        )

    if to_utc(rfq.submission_deadline) <= datetime.now(timezone.utc):

        raise HTTPException(

            status_code=409,

            detail="The RFQ submission deadline has passed",

        )

    if to_utc(data.valid_until) <= datetime.now(timezone.utc):

        raise HTTPException(

            status_code=422,

            detail="Quotation validity must be in the future",

        )

    existing = db.query(Quotation).filter(

        Quotation.rfq_id == rfq_id,

        Quotation.vendor_id == vendor.id,

    ).first()

    if existing:

        raise HTTPException(

            status_code=409,

            detail="You have already submitted a quotation for this RFQ",

        )

    rfq_items = db.query(RFQItem).filter(

        RFQItem.rfq_id == rfq_id

    ).all()

    if not rfq_items:

        raise HTTPException(

            status_code=409,

            detail="This RFQ has no items",

        )

    expected_item_ids = {item.id for item in rfq_items}

    submitted_item_ids = [item.rfq_item_id for item in data.items]

    if len(submitted_item_ids) != len(set(submitted_item_ids)):

        raise HTTPException(

            status_code=422,

            detail="Duplicate RFQ item IDs are not allowed",

        )

    if set(submitted_item_ids) != expected_item_ids:

        raise HTTPException(

            status_code=422,

            detail="Submit a price and tax rate for every RFQ item, and no others",

        )

    quotation = Quotation(

        rfq_id=rfq_id,

        vendor_id=vendor.id,

        delivery_days=data.delivery_days,

        valid_until=data.valid_until,

        document_url=data.document_url,

        comments=data.comments,

        status="SUBMITTED",

        items=[

            QuotationItem(

                rfq_item_id=item.rfq_item_id,

                unit_price=item.unit_price,

                tax_rate=item.tax_rate,

            )

            for item in data.items

        ],

    )

    db.add(quotation)

    try:

        db.commit()

        db.refresh(quotation)

    except IntegrityError:

        db.rollback()

        raise HTTPException(

            status_code=409,

            detail="A quotation already exists for this RFQ and vendor",

        )

    # Notify active procurement managers after the quotation is saved.

    managers = (

        db.query(User)

        .filter(

            User.role == "procurement_manager",

            User.is_active.is_(True),

            User.department_id == rfq.department_id,

        )

        .all()

    )

    subject = f"New Quotation Submitted for {rfq.rfq_number}"

    body = (

        f"A vendor has submitted a quotation for RFQ {rfq.rfq_number}.\n\n"

        f"RFQ Title: {rfq.title}\n"

        f"Quotation ID: {quotation.id}\n"

        f"Vendor Company: {vendor.company_name}\n"

        f"Delivery Days: {quotation.delivery_days}\n"

        f"Valid Until: {quotation.valid_until}\n\n"

        "Please log in to the procurement platform to review the quotation."

    )

    for manager in managers:

        await send_email(

            to_email=manager.email,

            subject=subject,

            body=body,

        )

    # Email failures are logged by the email service and do not undo submission.

    return (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(Quotation.id == quotation.id)

        .first()

    )

@router.get(

    "/{rfq_id}/quotations",

    response_model=list[QuotationResponse],

)

def list_quotations(

    rfq_id: int,

    page: int = Query(1, ge=1),

    page_size: int = Query(20, ge=1, le=100),

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user),

):

    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()

    if not rfq:

        raise HTTPException(status_code=404, detail="RFQ not found")



    if str(current_user.role).lower() in {"admin", "procurement_manager", "approver"}:

        ensure_rfq_department_access(rfq, current_user)



    query = (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(Quotation.rfq_id == rfq_id)

    )

    if current_user.role == "vendor":

        vendor = current_user.vendor_profile

        if not vendor or vendor.verification_status != "verified":

            raise HTTPException(status_code=403, detail="Verified vendor profile is required")

        query = query.filter(Quotation.vendor_id == vendor.id)

    elif str(current_user.role).lower() not in {

        "admin",

        "procurement_manager",

        "approver",

    }:

        raise HTTPException(status_code=403, detail="Access denied")

    return (

        query

        .order_by(Quotation.id.desc())

        .offset((page - 1) * page_size)

        .limit(page_size)

        .all()

    )

@router.get(

    "/{rfq_id}/quotations/mine",

    response_model=list[QuotationResponse],

)

def my_quotations(

    rfq_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user),

):

    if str(current_user.role).lower() != "vendor":

        raise HTTPException(

            status_code=403,

            detail="Only vendors can access this endpoint",

        )

    vendor = current_user.vendor_profile

    if not vendor or vendor.verification_status != "verified":

        raise HTTPException(

            status_code=403,

            detail="Verified vendor profile is required",

        )

    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()

    if not rfq:

        raise HTTPException(

            status_code=404,

            detail="RFQ not found",

        )

    return (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(

            Quotation.rfq_id == rfq_id,

            Quotation.vendor_id == vendor.id,

        )

        .all()

    )

@router.get("/{rfq_id}/quotations/comparison")

def compare_quotations(

    rfq_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(

        require_roles("admin", "procurement_manager", "approver")

    ),

):

    rfq = (

        db.query(RFQ)

        .options(selectinload(RFQ.items))

        .filter(RFQ.id == rfq_id)

        .first()

    )

    if not rfq:

        raise HTTPException(

            status_code=404,

            detail="RFQ not found",

        )



    ensure_rfq_department_access(rfq, current_user)



    rfq_items = {item.id: item for item in rfq.items}

    quotations = (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(Quotation.rfq_id == rfq_id)

        .all()

    )

    results = []

    for quotation in quotations:

        evaluation = (

            db.query(EvaluationScore)

            .filter(

                EvaluationScore.quotation_id == quotation.id

            )

            .first()

        )

        item_details = []

        subtotal = Decimal("0.00")

        total_tax = Decimal("0.00")

        for quote_item in quotation.items:

            rfq_item = rfq_items.get(quote_item.rfq_item_id)

            if not rfq_item:

                continue

            quantity = Decimal(str(rfq_item.quantity))

            unit_price = Decimal(str(quote_item.unit_price))

            tax_rate = Decimal(str(quote_item.tax_rate))

            line_subtotal = (quantity * unit_price).quantize(

                Decimal("0.01")

            )

            line_tax = (

                line_subtotal * tax_rate / Decimal("100")

            ).quantize(Decimal("0.01"))

            line_total = line_subtotal + line_tax

            subtotal += line_subtotal

            total_tax += line_tax

            item_details.append(

                {

                    "rfq_item_id": rfq_item.id,

                    "item_name": rfq_item.item_name,

                    "quantity": float(quantity),

                    "unit_price": float(unit_price),

                    "tax_rate": float(tax_rate),

                    "subtotal": float(line_subtotal),

                    "tax_amount": float(line_tax),

                    "total": float(line_total),

                }

            )

        grand_total = subtotal + total_tax

        results.append(

            {

                "quotation_id": quotation.id,

                "vendor_id": quotation.vendor_id,

                "delivery_days": quotation.delivery_days,

                "valid_until": quotation.valid_until,

                "status": quotation.status,

                "items": item_details,

                "subtotal": float(subtotal),

                "total_tax": float(total_tax),

                "grand_total": float(grand_total),

                "total_score": (

                    float(evaluation.total_score)

                    if evaluation

                    else None

                ),

                "decision": (

                    evaluation.decision

                    if evaluation

                    else "PENDING"

                ),

                "comments": (

                    evaluation.comments

                    if evaluation

                    else None

                ),

            }

        )

    return {

        "rfq_id": rfq.id,

        "rfq_number": rfq.rfq_number,

        "quotation_count": len(results),

        "quotations": results,

    }

@router.post("/{rfq_id}/quotations/documents")

def upload_quotation_document(

    rfq_id: int,

    file: UploadFile = File(...),

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user),

):

    if str(current_user.role).lower() != "vendor":

        raise HTTPException(

            status_code=403,

            detail="Only vendors can upload quotation documents",

        )

    vendor = current_user.vendor_profile

    if not vendor or vendor.verification_status != "verified":

        raise HTTPException(

            status_code=403,

            detail="Vendor verification is required",

        )

    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()

    if not rfq:

        raise HTTPException(

            status_code=404,

            detail="RFQ not found",

        )

    if rfq.status != "PUBLISHED":

        raise HTTPException(

            status_code=409,

            detail="Documents can only be uploaded for published RFQs",

        )

    if to_utc(rfq.submission_deadline) <= datetime.now(timezone.utc):

        raise HTTPException(

            status_code=409,

            detail="The RFQ submission deadline has passed",

        )

    allowed_extensions = {".pdf", ".doc", ".docx", ".xlsx"}

    extension = Path(file.filename or "").suffix.lower()

    if extension not in allowed_extensions:

        raise HTTPException(

            status_code=422,

            detail="Only PDF, DOC, DOCX, and XLSX files are allowed",

        )

    try:

        document_url = upload_document(

            file=file.file,

            folder="procurement_saas/quotation_documents",

        )

    except RuntimeError as exc:

        raise HTTPException(

            status_code=503,

            detail=str(exc),

        ) from exc

    except Exception as exc:

        raise HTTPException(

            status_code=502,

            detail="Failed to upload quotation document to cloud storage",

        ) from exc

    finally:

        file.file.close()

    return {

        "message": "Quotation document uploaded successfully",

        "rfq_id": rfq_id,

        "filename": file.filename,

        "document_url": document_url,

    }

# Request schemas for editing an existing quotation.

class QuotationItemUpdate(BaseModel):

    rfq_item_id: int = Field(gt=0)

    unit_price: Decimal = Field(gt=0)

    tax_rate: Decimal = Field(ge=0, le=100)

class QuotationUpdate(BaseModel):

    delivery_days: int = Field(gt=0)

    valid_until: datetime

    comments: str | None = None

    items: list[QuotationItemUpdate] = Field(min_length=1)

@router.patch("/{rfq_id}/quotations/{quotation_id}", response_model=QuotationResponse)

def update_quotation(

    rfq_id: int,

    quotation_id: int,

    data: QuotationUpdate,

    db: Session = Depends(get_db),

    current_user: User = Depends(get_current_user),

):

    if str(current_user.role).lower() != "vendor":

        raise HTTPException(

            status_code=403,

            detail="Only vendors can edit quotations",

        )

    vendor = current_user.vendor_profile

    if not vendor or vendor.verification_status != "verified":

        raise HTTPException(

            status_code=403,

            detail="Vendor verification is required",

        )

    quotation = (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(

            Quotation.id == quotation_id,

            Quotation.rfq_id == rfq_id,

            Quotation.vendor_id == vendor.id,

        )

        .first()

    )

    if not quotation:

        raise HTTPException(status_code=404, detail="Quotation not found")

    rfq = (

        db.query(RFQ)

        .options(selectinload(RFQ.items))

        .filter(RFQ.id == rfq_id)

        .first()

    )

    if not rfq:

        raise HTTPException(status_code=404, detail="RFQ not found")

    if rfq.status != "PUBLISHED":

        raise HTTPException(

            status_code=409,

            detail="Only published RFQs can receive quotation updates",

        )

    if quotation.status != "SUBMITTED":

        raise HTTPException(

            status_code=409,

            detail="This quotation can no longer be edited",

        )

    if not rfq.submission_deadline or to_utc(rfq.submission_deadline) <= datetime.now(timezone.utc):

        raise HTTPException(

            status_code=409,

            detail="The RFQ submission deadline has passed",

        )

    if to_utc(data.valid_until) <= datetime.now(timezone.utc):

        raise HTTPException(

            status_code=422,

            detail="Quotation validity must be in the future",

        )

    rfq_items = {item.id: item for item in rfq.items}

    submitted_ids = [item.rfq_item_id for item in data.items]

    if len(submitted_ids) != len(set(submitted_ids)):

        raise HTTPException(

            status_code=422,

            detail="Duplicate RFQ item IDs are not allowed",

        )

    if set(submitted_ids) != set(rfq_items.keys()):

        raise HTTPException(

            status_code=422,

            detail="Submit every RFQ item exactly once",

        )

    try:

        quotation.delivery_days = data.delivery_days

        quotation.valid_until = data.valid_until

        quotation.comments = data.comments

        quotation.items.clear()

        for item_data in data.items:

            quotation.items.append(

                QuotationItem(

                    rfq_item_id=item_data.rfq_item_id,

                    unit_price=item_data.unit_price,

                    tax_rate=item_data.tax_rate,

                )

            )

        db.commit()

        db.refresh(quotation)

    except Exception:

        db.rollback()

        raise

    return (

        db.query(Quotation)

        .options(selectinload(Quotation.items))

        .filter(Quotation.id == quotation.id)

        .first()

    )
