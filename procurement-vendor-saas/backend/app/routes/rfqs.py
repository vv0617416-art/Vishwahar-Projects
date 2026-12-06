from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session, selectinload
from app.core.dependencies import get_current_user, require_roles
from app.db.database import get_db
from app.models.department import Department
from app.models.rfq import RFQ
from app.models.rfq_item import RFQItem
from app.models.user import User
from app.models.vendor import Vendor
from app.services.email_service import send_email
from app.services.storage_service import upload_document
from app.schemas.rfq import RFQCreate, RFQResponse
router = APIRouter(prefix="/rfqs", tags=["RFQ Management"])
def utc_now():
    return datetime.now(timezone.utc)
def as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)
def ensure_rfq_department_access(rfq: RFQ, current_user: User) -> None:
    """Restrict internal users to RFQs belonging to their assigned department."""
    role = str(current_user.role).lower()
    if role == "admin":
        return
    if role in {"procurement_manager", "approver"}:
        if (
            current_user.department_id is None
            or rfq.department_id != current_user.department_id
        ):
            raise HTTPException(
                status_code=403,
                detail="You can only access RFQs in your assigned department",
            )
@router.post(
    "",
    response_model=RFQResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_rfq(
    data: RFQCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
    ),
):
    if as_utc(data.submission_deadline) <= utc_now():
        raise HTTPException(
            status_code=422,
            detail="Submission deadline must be in the future",
        )
    if data.required_delivery_date and (
        as_utc(data.required_delivery_date)
        < as_utc(data.submission_deadline)
    ):
        raise HTTPException(
            status_code=422,
            detail="Delivery date cannot be before the submission deadline",
        )
    if str(current_user.role).lower() == "procurement_manager":
        if current_user.department_id is None:
            raise HTTPException(
                status_code=400,
                detail="Assign a department to your account before creating RFQs",
            )
        if (
            data.department_id is not None
            and data.department_id != current_user.department_id
        ):
            raise HTTPException(
                status_code=403,
                detail="You can only create RFQs for your assigned department",
            )
        rfq_department_id = current_user.department_id
    else:
        rfq_department_id = data.department_id
    if rfq_department_id is not None:
        department = db.get(Department, rfq_department_id)
        if department is None:
            raise HTTPException(
                status_code=404,
                detail="Department not found",
            )
    rfq = RFQ(
        rfq_number=f"RFQ-{uuid4().hex[:12].upper()}",
        title=data.title,
        description=data.description,
        department_id=rfq_department_id,
        created_by=current_user.id,
        status="DRAFT",
        submission_deadline=data.submission_deadline,
        required_delivery_date=data.required_delivery_date,
        terms_and_conditions=data.terms_and_conditions,
        items=[
            RFQItem(
                item_name=item.item_name,
                description=item.description,
                quantity=item.quantity,
                unit=item.unit,
            )
            for item in data.items
        ],
    )
    db.add(rfq)
    db.commit()
    db.refresh(rfq)
    return (
        db.query(RFQ)
        .options(selectinload(RFQ.items))
        .filter(RFQ.id == rfq.id)
        .first()
    )
@router.get("", response_model=list[RFQResponse])
def list_rfqs(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    rfq_status: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None, max_length=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(RFQ).options(selectinload(RFQ.items))
    if str(current_user.role).lower() == "vendor":
        vendor = current_user.vendor_profile
        if not vendor or str(vendor.verification_status).lower() != "verified":
            return []

        # Vendors only see published RFQs from their assigned department.
        if current_user.department_id is None:
            return []

        query = query.filter(
            RFQ.status == "PUBLISHED",
            RFQ.department_id == current_user.department_id,
        )
    elif str(current_user.role).lower() == "admin":
        pass
    elif str(current_user.role).lower() in {"procurement_manager", "approver"}:
        if current_user.department_id is None:
            return []
        query = query.filter(RFQ.department_id == current_user.department_id)
    else:
        raise HTTPException(status_code=403, detail="Access denied")
    if rfq_status:
        query = query.filter(RFQ.status == rfq_status.upper())
    if search:
        query = query.filter(RFQ.title.ilike(f"%{search}%"))
    return (
        query.order_by(RFQ.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
@router.get("/{rfq_id}", response_model=RFQResponse)
def get_rfq(
    rfq_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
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
    if str(current_user.role).lower() == "vendor":
        vendor = current_user.vendor_profile
        if (
            not vendor
            or vendor.verification_status != "verified"
            or rfq.status != "PUBLISHED"
        ):
            raise HTTPException(
                status_code=403,
                detail="Access denied",
            )
    elif str(current_user.role).lower() not in {
        "admin",
        "procurement_manager",
        "approver",
    }:
        raise HTTPException(
            status_code=403,
            detail="Access denied",
        )
    return rfq
@router.patch("/{rfq_id}", response_model=RFQResponse)
def update_rfq(
    rfq_id: int,
    data: RFQCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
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
    if rfq.status != "DRAFT":
        raise HTTPException(
            status_code=409,
            detail="Only draft RFQs can be updated",
        )
    if as_utc(data.submission_deadline) <= utc_now():
        raise HTTPException(
            status_code=422,
            detail="Submission deadline must be in the future",
        )
    if data.required_delivery_date and (
        as_utc(data.required_delivery_date)
        < as_utc(data.submission_deadline)
    ):
        raise HTTPException(
            status_code=422,
            detail="Delivery date cannot be before the submission deadline",
        )
    if str(current_user.role).lower() == "procurement_manager":
        if data.department_id not in (None, current_user.department_id):
            raise HTTPException(
                status_code=403,
                detail="You can only keep RFQs in your assigned department",
            )
        updated_department_id = current_user.department_id
    else:
        updated_department_id = data.department_id
    if updated_department_id is not None:
        department = db.get(Department, updated_department_id)
        if department is None:
            raise HTTPException(
                status_code=404,
                detail="Department not found",
            )
    rfq.title = data.title
    rfq.description = data.description
    rfq.department_id = updated_department_id
    rfq.submission_deadline = data.submission_deadline
    rfq.required_delivery_date = data.required_delivery_date
    rfq.terms_and_conditions = data.terms_and_conditions
    # Replace the draft RFQ's items with the submitted items.
    rfq.items.clear()
    for item in data.items:
        rfq.items.append(
            RFQItem(
                item_name=item.item_name,
                description=item.description,
                quantity=item.quantity,
                unit=item.unit,
            )
        )
    db.commit()
    db.refresh(rfq)
    return (
        db.query(RFQ)
        .options(selectinload(RFQ.items))
        .filter(RFQ.id == rfq.id)
        .first()
    )
@router.patch("/{rfq_id}/publish", response_model=RFQResponse)
async def publish_rfq(
    rfq_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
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
    if rfq.status != "DRAFT":
        raise HTTPException(
            status_code=409,
            detail="Only draft RFQs can be published",
        )
    if as_utc(rfq.submission_deadline) <= utc_now():
        raise HTTPException(
            status_code=422,
            detail="Cannot publish an RFQ with a past deadline",
        )
    rfq.status = "PUBLISHED"
    db.commit()
    db.refresh(rfq)
    # Notify only active vendors whose profiles have been verified.
    verified_vendors = (
        db.query(User)
        .join(Vendor, Vendor.user_id == User.id)
        .filter(
            Vendor.verification_status == "verified",
            User.is_active.is_(True),
        )
        .all()
    )
    subject = f"New RFQ Published: {rfq.rfq_number}"
    body = (
        f"A new Request for Quotation has been published.\n\n"
        f"RFQ Number: {rfq.rfq_number}\n"
        f"Title: {rfq.title}\n"
        f"Description: {rfq.description or 'Not provided'}\n"
        f"Submission Deadline: {rfq.submission_deadline}\n"
        f"Required Delivery Date: {rfq.required_delivery_date or 'Not specified'}\n\n"
        "Please log in to the procurement platform to review the RFQ and submit your quotation before the deadline."
    )
    for vendor_user in verified_vendors:
        await send_email(
            to_email=vendor_user.email,
            subject=subject,
            body=body,
        )
    # Email failures are logged by the email service and do not undo publication.
    return rfq
@router.patch("/{rfq_id}/close", response_model=RFQResponse)
def close_rfq(
    rfq_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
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
    if rfq.status != "PUBLISHED":
        raise HTTPException(
            status_code=409,
            detail="Only published RFQs can be closed",
        )
    rfq.status = "CLOSED"
    db.commit()
    db.refresh(rfq)
    return rfq
@router.patch("/{rfq_id}/cancel")
def cancel_rfq(
    rfq_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
    ),
):
    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()
    if not rfq:
        raise HTTPException(
            status_code=404,
            detail="RFQ not found",
        )
    ensure_rfq_department_access(rfq, current_user)
    if rfq.status not in {"DRAFT", "PUBLISHED"}:
        raise HTTPException(
            status_code=409,
            detail=f"Cannot cancel an RFQ with status {rfq.status}",
        )
    rfq.status = "CANCELLED"
    db.commit()
    db.refresh(rfq)
    return {
        "message": "RFQ cancelled successfully",
        "rfq_id": rfq.id,
        "rfq_number": rfq.rfq_number,
        "status": rfq.status,
    }
@router.post("/{rfq_id}/documents")
def upload_rfq_document(
    rfq_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("admin", "procurement_manager")
    ),
):
    rfq = db.query(RFQ).filter(RFQ.id == rfq_id).first()
    if not rfq:
        raise HTTPException(
            status_code=404,
            detail="RFQ not found",
        )
    ensure_rfq_department_access(rfq, current_user)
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
            folder="procurement_saas/rfq_documents",
        )
    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Failed to upload RFQ document to cloud storage",
        ) from exc
    finally:
        file.file.close()
    return {
        "message": "RFQ document uploaded successfully",
        "rfq_id": rfq.id,
        "filename": file.filename,
        "document_url": document_url,
    }
