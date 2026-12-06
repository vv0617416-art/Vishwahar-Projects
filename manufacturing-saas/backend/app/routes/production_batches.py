from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db

from app.models.bill_of_material import BillOfMaterial
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.raw_material import RawMaterial
from app.models.product import Product
from app.models.user import User

from app.schemas.production_batch import (
    ProductionBatchCreate,
    ProductionBatchResponse,
    ProductionBatchUpdate,
)

from app.services.production_status import transition_order
from app.services.email_service import send_email


router = APIRouter(
    prefix="/production-batches",
    tags=["Production Batches"],
)




def get_batch_for_user(
    db: Session,
    batch_id: int,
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
            ProductionBatch.id == batch_id
        )
    )

    # Super Admin can access batches from all organizations
    if current_user.role == "super_admin":
        return query.first()

    # Other users must belong to an organization
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    return (
        query
        .filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )
        .first()
    )




def get_order_for_user(
    db: Session,
    order_id: int,
    current_user: User,
):
    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id == order_id
        )
    )

    # Super Admin can access all organizations
    if current_user.role == "super_admin":
        return query.first()

    # Other users must belong to an organization
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    return (
        query
        .filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )
        .first()
    )



def move_order_to_in_progress(
    db: Session,
    production_order: ProductionOrder,
    current_user: User,
):
    workflow = {
        "DRAFT": "PLANNED",
        "PLANNED": "MATERIAL_CHECK",
        "MATERIAL_CHECK": "READY",
        "READY": "IN_PROGRESS",
    }

    while production_order.status != "IN_PROGRESS":

        next_status = workflow.get(
            production_order.status
        )

        if not next_status:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Production order cannot start from "
                    f"status: {production_order.status}"
                ),
            )

        transition_order(
            db=db,
            order=production_order,
            new_status=next_status,
            user=current_user,
            remarks="Production batch started",
        )




@router.post(
    "",
    response_model=ProductionBatchResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_production_batch(
    data: ProductionBatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
 

    production_order = get_order_for_user(
        db=db,
        order_id=data.production_order_id,
        current_user=current_user,
    )

    if not production_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

  

    if production_order.status in {
        "COMPLETED",
        "QUALITY_CHECK",
        "APPROVED",
        "FAILED",
        "REWORK_REQUIRED",
    }:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot create a batch for this order status",
        )


    if data.planned_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Planned quantity must be greater than zero",
        )


    existing_batches = (
        db.query(ProductionBatch)
        .filter(
            ProductionBatch.production_order_id
            == production_order.id
        )
        .all()
    )

    already_planned = sum(
        float(batch.planned_quantity)
        for batch in existing_batches
    )

    remaining_quantity = (
        float(production_order.planned_quantity)
        - already_planned
    )

    if float(data.planned_quantity) > remaining_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Batch quantity exceeds remaining production "
                f"order quantity ({remaining_quantity})"
            ),
        )

    

    existing_batch = (
        db.query(ProductionBatch)
        .filter(
            ProductionBatch.batch_number
            == data.batch_number
        )
        .first()
    )

    if existing_batch:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Batch number already exists",
        )



    batch = ProductionBatch(
        production_order_id=production_order.id,
        batch_number=data.batch_number,
        planned_quantity=data.planned_quantity,
        produced_quantity=0,
        rejected_quantity=0,
        status="PENDING",
    )

    try:
        db.add(batch)
        db.commit()
        db.refresh(batch)

    except Exception:
        db.rollback()
        raise

    return batch




@router.get(
    "/{batch_id}",
    response_model=ProductionBatchResponse,
)
def get_production_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

    return batch




@router.post("/{batch_id}/start")
def start_production_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
  

    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )


    if batch.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PENDING batches can be started",
        )



    production_order = get_order_for_user(
        db=db,
        order_id=batch.production_order_id,
        current_user=current_user,
    )

    if not production_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

 
    organization_id = production_order.organization_id

  

    bom_items = (
        db.query(BillOfMaterial)
        .filter(
            BillOfMaterial.product_id
            == production_order.product_id
        )
        .all()
    )

    if not bom_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bill of materials not configured for this product",
        )



    insufficient_materials = []

    for bom in bom_items:

        required_quantity = (
            float(bom.required_quantity)
            * float(batch.planned_quantity)
        )

        material = (
            db.query(RawMaterial)
            .filter(
                RawMaterial.id == bom.material_id,
                RawMaterial.organization_id
                == organization_id,
            )
            .first()
        )

        if not material:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=(
                    f"Raw material {bom.material_id} not found"
                ),
            )

        if not material.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Raw material {material.name} is inactive"
                ),
            )

        if (
            float(material.current_stock)
            < required_quantity
        ):
            insufficient_materials.append(
                {
                    "material_id": material.id,
                    "material_name": material.name,
                    "required_quantity": required_quantity,
                    "available_quantity": float(
                        material.current_stock
                    ),
                }
            )



    if insufficient_materials:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": "Insufficient inventory for production.",
                "materials": insufficient_materials,
            },
        )

 

    try:
        move_order_to_in_progress(
            db=db,
            production_order=production_order,
            current_user=current_user,
        )

        now = datetime.utcnow()

        batch.status = "IN_PROGRESS"
        batch.started_at = now

        if not production_order.actual_start_date:
            production_order.actual_start_date = now

        db.add(batch)
        db.add(production_order)

        db.commit()

        db.refresh(batch)
        db.refresh(production_order)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Production started successfully",
        "batch_id": batch.id,
        "batch_status": batch.status,
        "production_order_status": production_order.status,
    }




@router.post("/{batch_id}/complete")
def complete_production_batch(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
  

    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )



    if batch.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only IN_PROGRESS batches can be completed",
        )

   

    production_order = get_order_for_user(
        db=db,
        order_id=batch.production_order_id,
        current_user=current_user,
    )

    if not production_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )


    if production_order.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Production order must be IN_PROGRESS",
        )

 

    produced_quantity = float(
        batch.produced_quantity
    )

    rejected_quantity = float(
        batch.rejected_quantity
    )

    planned_quantity = float(
        batch.planned_quantity
    )

    if produced_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Produced quantity must be greater than zero",
        )

    if produced_quantity > planned_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Produced quantity cannot exceed planned quantity",
        )

    if rejected_quantity < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejected quantity cannot be negative",
        )

    if rejected_quantity > produced_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejected quantity cannot exceed produced quantity",
        )


    try:
        batch.status = "COMPLETED"
        batch.completed_at = datetime.utcnow()

        db.add(batch)
        db.flush()



        unfinished_batches = (
            db.query(ProductionBatch)
            .filter(
                ProductionBatch.production_order_id
                == production_order.id,
                ProductionBatch.id != batch.id,
                ProductionBatch.status.in_(
                    [
                        "PENDING",
                        "IN_PROGRESS",
                    ]
                ),
            )
            .count()
        )

   

        if unfinished_batches == 0:

            transition_order(
                db=db,
                order=production_order,
                new_status="COMPLETED",
                user=current_user,
                remarks="All production batches completed",
            )

            production_order.actual_end_date = (
                datetime.utcnow()
            )

        db.add(production_order)

        db.commit()

        db.refresh(batch)
        db.refresh(production_order)

    except Exception:
        db.rollback()
        raise

   

    email_sent = False

    try:
        # IMPORTANT:
        # Use production order organization,
        # not current user's organization.
        order_creator = (
            db.query(User)
            .filter(
                User.id == production_order.created_by,
                User.organization_id
                == production_order.organization_id,
            )
            .first()
        )

        product = (
            db.query(Product)
            .filter(
                Product.id
                == production_order.product_id,
                Product.organization_id
                == production_order.organization_id,
            )
            .first()
        )

        if order_creator and order_creator.email:

            product_name = (
                product.name
                if product
                else "N/A"
            )

            email_sent = send_email(
                to_email=order_creator.email,
                subject="Production Batch Completed",
                body=(
                    f"Hello {order_creator.email},\n\n"
                    "Your production batch has been completed.\n\n"
                    f"Order Number: "
                    f"{production_order.order_number}\n"
                    f"Batch Number: "
                    f"{batch.batch_number}\n"
                    f"Product: {product_name}\n"
                    f"Planned Quantity: "
                    f"{batch.planned_quantity}\n"
                    f"Produced Quantity: "
                    f"{batch.produced_quantity}\n"
                    f"Rejected Quantity: "
                    f"{batch.rejected_quantity}\n"
                    f"Batch Status: {batch.status}\n"
                    f"Production Order Status: "
                    f"{production_order.status}\n\n"
                    "Thank you."
                ),
            )

    except Exception:
        # Email failure must not undo completed production.
        email_sent = False

    return {
        "message": "Production batch completed successfully",
        "batch_id": batch.id,
        "batch_status": batch.status,
        "production_order_id": production_order.id,
        "production_order_status": production_order.status,
        "produced_quantity": batch.produced_quantity,
        "rejected_quantity": batch.rejected_quantity,
        "email_sent": email_sent,
    }




@router.patch("/{batch_id}/quantities")
def update_production_batch_quantities(
    batch_id: int,
    data: ProductionBatchUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "operator",
        )
    ),
):
    

    batch = get_batch_for_user(
        db=db,
        batch_id=batch_id,
        current_user=current_user,
    )

    if not batch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production batch not found",
        )

  

    if batch.status != "IN_PROGRESS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only IN_PROGRESS batches can be updated",
        )



    if data.produced_quantity > float(
        batch.planned_quantity
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Produced quantity cannot exceed planned quantity",
        )

    if data.rejected_quantity > data.produced_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Rejected quantity cannot exceed produced quantity",
        )

  

    try:
        batch.produced_quantity = (
            data.produced_quantity
        )

        batch.rejected_quantity = (
            data.rejected_quantity
        )

        db.add(batch)
        db.commit()
        db.refresh(batch)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Production batch quantities updated successfully",
        "batch_id": batch.id,
        "produced_quantity": batch.produced_quantity,
        "rejected_quantity": batch.rejected_quantity,
        "batch_status": batch.status,
    }