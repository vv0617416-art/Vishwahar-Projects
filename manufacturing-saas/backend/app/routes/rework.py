from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db

from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.quality_inspection import QualityInspection
from app.models.rework_order import ReworkOrder
from app.models.user import User

from app.schemas.rework_order import ReworkOrderCreate

from app.services.email_service import send_email
from app.services.production_status import transition_order




router = APIRouter(
    prefix="",
    tags=["Batch Approval & Rework"],
)




def get_batch_for_user(
    batch_id: int,
    db: Session,
    current_user: User,
):
    query = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
        )
    )

    if current_user.role == "super_admin":
        batch = query.first()

    else:
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        batch = (
            query
            .filter(
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

    return batch




def get_rework_for_user(
    rework_id: int,
    db: Session,
    current_user: User,
):
    query = (
        db.query(ReworkOrder)
        .join(
            ProductionBatch,
            ReworkOrder.production_batch_id
            == ProductionBatch.id,
        )
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id
            == ProductionOrder.id,
        )
        .filter(
            ReworkOrder.id == rework_id,
        )
    )

    if current_user.role == "super_admin":
        rework = query.first()

    else:
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        rework = (
            query
            .filter(
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

    if not rework:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rework order not found",
        )

    return rework




def get_order_for_batch(
    batch: ProductionBatch,
    db: Session,
    current_user: User,
):
    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id
            == batch.production_order_id,
        )
    )

    if current_user.role == "super_admin":
        order = query.first()

    else:
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not assigned to an organization",
            )

        order = (
            query
            .filter(
                ProductionOrder.organization_id
                == current_user.organization_id,
            )
            .first()
        )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

    return order




def send_rework_notification(
    db: Session,
    batch: ProductionBatch,
    rework: ReworkOrder,
    subject: str,
    message: str,
):
    order = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id
            == batch.production_order_id,
        )
        .first()
    )

    if not order:
        return False

    order_creator = (
        db.query(User)
        .filter(
            User.id == order.created_by,
        )
        .first()
    )

    if not order_creator or not order_creator.email:
        return False

    email_body = f"""
Hello {order_creator.email},

{message}

Production Order: {order.order_number}
Batch Number: {batch.batch_number}
Rework Order ID: {rework.id}
Rework Quantity: {rework.quantity}
Rework Reason: {rework.reason}
Rework Status: {rework.status}
Batch Status: {batch.status}

Regards,
Manufacturing SaaS Platform
"""

    try:
        return send_email(
            to_email=order_creator.email,
            subject=subject,
            body=email_body,
        )
    except Exception:
        return False




@router.post(
    "/batches/{batch_id}/approve",
)
def approve_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "quality_manager",
        )
    ),
):
    batch = get_batch_for_user(
        batch_id=batch_id,
        db=db,
        current_user=current_user,
    )

    if batch.status != "QUALITY_CHECK":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Only batches in QUALITY_CHECK "
                "can be approved"
            ),
        )

    latest_inspection = (
        db.query(QualityInspection)
        .filter(
            QualityInspection.production_batch_id
            == batch.id,
        )
        .order_by(
            QualityInspection.inspected_at.desc(),
            QualityInspection.id.desc(),
        )
        .first()
    )

    if not latest_inspection:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch requires a quality inspection "
                "before approval"
            ),
        )

    if latest_inspection.status != "PASS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Latest inspection did not pass",
        )

    if batch.produced_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Produced quantity must be greater than zero",
        )

    if batch.rejected_quantity < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejected quantity cannot be negative",
        )

    if batch.rejected_quantity > batch.produced_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejected quantity cannot exceed produced quantity",
        )

    order = get_order_for_batch(
        batch=batch,
        db=db,
        current_user=current_user,
    )

    try:
        transition_order(
            db=db,
            order=order,
            new_status="APPROVED",
            user=current_user,
            remarks=(
                f"Batch {batch.batch_number} "
                "approved after PASS inspection"
            ),
        )

        batch.status = "APPROVED"

        db.add(batch)
        db.commit()

        db.refresh(batch)
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Batch approved successfully",
        "batch_id": batch.id,
        "batch_status": batch.status,
        "production_order_id": order.id,
        "production_order_status": order.status,
    }




@router.post(
    "/batches/{batch_id}/reject",
)
def reject_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "quality_manager",
        )
    ),
):
    """
    Reject a batch after a failed quality inspection.

    Batch:
        QUALITY_CHECK -> FAILED

    Production Order:
        QUALITY_CHECK -> REWORK_REQUIRED
    """

    batch = get_batch_for_user(
        batch_id=batch_id,
        db=db,
        current_user=current_user,
    )

    if batch.status not in [
        "QUALITY_CHECK",
        "FAILED",
    ]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Only batches in QUALITY_CHECK or FAILED "
                "can be rejected"
            ),
        )

    latest_inspection = (
        db.query(QualityInspection)
        .filter(
            QualityInspection.production_batch_id
            == batch.id,
        )
        .order_by(
            QualityInspection.inspected_at.desc(),
            QualityInspection.id.desc(),
        )
        .first()
    )

    if not latest_inspection:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch requires a quality inspection "
                "before rejection"
            ),
        )

    
    if latest_inspection.status != "FAILED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch can only be rejected after "
                "a failed quality inspection"
            ),
        )

    order = get_order_for_batch(
        batch=batch,
        db=db,
        current_user=current_user,
    )

    try:
        
        if order.status != "REWORK_REQUIRED":
            transition_order(
                db=db,
                order=order,
                new_status="REWORK_REQUIRED",
                user=current_user,
                remarks=(
                    f"Batch {batch.batch_number} rejected "
                    "after FAILED quality inspection"
                ),
            )

        # Mark batch as failed
        batch.status = "FAILED"

        db.add(batch)
        db.commit()

        db.refresh(batch)
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Batch rejected successfully",
        "batch_id": batch.id,
        "batch_status": batch.status,
        "production_order_id": order.id,
        "production_order_status": order.status,
    }




@router.post(
    "/batches/{batch_id}/rework",
    status_code=status.HTTP_201_CREATED,
)
def create_rework_order(
    batch_id: int,
    data: ReworkOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "quality_manager",
            "production_manager",
        )
    ),
):
    batch = get_batch_for_user(
        batch_id=batch_id,
        db=db,
        current_user=current_user,
    )

    if batch.status != "FAILED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Rework can only be created "
                "for failed batches"
            ),
        )

    if data.quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rework quantity must be greater than zero",
        )

    if data.quantity > batch.rejected_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Rework quantity cannot exceed "
                "rejected quantity"
            ),
        )

    order = get_order_for_batch(
        batch=batch,
        db=db,
        current_user=current_user,
    )

    if order.status != "REWORK_REQUIRED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Production order is not "
                "marked for rework"
            ),
        )

    try:
        rework = ReworkOrder(
            production_batch_id=batch.id,
            reason=data.reason,
            quantity=data.quantity,
            status="CREATED",
        )

        batch.status = "REWORK_REQUIRED"

        db.add(rework)
        db.add(batch)

        db.commit()

        db.refresh(rework)
        db.refresh(batch)

    except Exception:
        db.rollback()
        raise

    email_sent = send_rework_notification(
        db=db,
        batch=batch,
        rework=rework,
        subject=(
            f"Rework Order Created - "
            f"Batch {batch.batch_number}"
        ),
        message="A new rework order has been created.",
    )

    return {
        "message": "Rework order created successfully",
        "rework_order_id": rework.id,
        "batch_id": batch.id,
        "rework_quantity": rework.quantity,
        "rework_status": rework.status,
        "batch_status": batch.status,
        "email_sent": email_sent,
    }



@router.post(
    "/rework-orders/{rework_id}/start",
)
def start_rework(
    rework_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
    rework = get_rework_for_user(
        rework_id=rework_id,
        db=db,
        current_user=current_user,
    )

    if rework.status != "CREATED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Only CREATED rework orders "
                "can be started"
            ),
        )

    batch = get_batch_for_user(
        batch_id=rework.production_batch_id,
        db=db,
        current_user=current_user,
    )

    if batch.status != "REWORK_REQUIRED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch is not marked as "
                "requiring rework"
            ),
        )

    order = get_order_for_batch(
        batch=batch,
        db=db,
        current_user=current_user,
    )

    if order.status != "REWORK_REQUIRED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Production order is not "
                "ready for rework"
            ),
        )

    try:
        transition_order(
            db=db,
            order=order,
            new_status="IN_PROGRESS",
            user=current_user,
            remarks=(
                f"Rework started for "
                f"batch {batch.batch_number}"
            ),
        )

        rework.status = "IN_PROGRESS"
        rework.started_at = datetime.utcnow()

        db.add(rework)

        db.commit()

        db.refresh(rework)
        db.refresh(batch)
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    email_sent = send_rework_notification(
        db=db,
        batch=batch,
        rework=rework,
        subject=(
            f"Rework Started - "
            f"Batch {batch.batch_number}"
        ),
        message="The rework process has started.",
    )

    return {
        "message": "Rework started successfully",
        "rework_order_id": rework.id,
        "rework_status": rework.status,
        "batch_status": batch.status,
        "production_order_status": order.status,
        "email_sent": email_sent,
    }



@router.post(
    "/rework-orders/{rework_id}/complete",
)
def complete_rework(
    rework_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
    rework = get_rework_for_user(
        rework_id=rework_id,
        db=db,
        current_user=current_user,
    )

    if rework.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Only IN_PROGRESS rework orders "
                "can be completed"
            ),
        )

    batch = get_batch_for_user(
        batch_id=rework.production_batch_id,
        db=db,
        current_user=current_user,
    )

    if batch.status != "REWORK_REQUIRED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch is not in "
                "REWORK_REQUIRED status"
            ),
        )

    order = get_order_for_batch(
        batch=batch,
        db=db,
        current_user=current_user,
    )

    if order.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Production order must be "
                "IN_PROGRESS"
            ),
        )

    try:
        rework.status = "COMPLETED"
        rework.completed_at = datetime.utcnow()

        # Batch returns to production
        # and must be processed and inspected again.
        batch.status = "IN_PROGRESS"

        db.add(rework)
        db.add(batch)

        db.commit()

        db.refresh(rework)
        db.refresh(batch)
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    email_sent = send_rework_notification(
        db=db,
        batch=batch,
        rework=rework,
        subject=(
            f"Rework Completed - "
            f"Batch {batch.batch_number}"
        ),
        message=(
            "The rework process has been completed. "
            "The batch has returned to production and "
            "must be processed and inspected again."
        ),
    )

    return {
        "message": (
            "Rework completed; "
            "batch returned to production"
        ),
        "rework_order_id": rework.id,
        "rework_status": rework.status,
        "batch_id": batch.id,
        "batch_status": batch.status,
        "production_order_status": order.status,
        "email_sent": email_sent,
    }