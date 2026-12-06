from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db

from app.models.bill_of_material import BillOfMaterial
from app.models.product import Product
from app.models.production_order import ProductionOrder
from app.models.production_status_history import ProductionStatusHistory
from app.models.raw_material import RawMaterial
from app.models.user import User

from app.schemas.production_order import (
    ProductionOrderCreate,
    ProductionOrderResponse,
)

from app.services.production_status import transition_order
from app.services.email_service import send_email


router = APIRouter(
    prefix="/production-orders",
    tags=["Production Orders"],
)




@router.post(
    "",
    response_model=ProductionOrderResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_production_order(
    data: ProductionOrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    

    if current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to an organization",
        )

    organization_id = current_user.organization_id


    product = (
        db.query(Product)
        .filter(
            Product.id == data.product_id,
            Product.organization_id == organization_id,
            Product.is_active.is_(True),
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )


    existing_order = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.order_number == data.order_number
        )
        .first()
    )

    if existing_order:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Production order number already exists",
        )



    if data.planned_quantity <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Planned quantity must be greater than zero",
        )

  

    if data.planned_end_date < data.planned_start_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Planned end date cannot be before planned start date",
        )

    

    production_order = ProductionOrder(
        organization_id=organization_id,
        product_id=data.product_id,
        order_number=data.order_number,
        planned_quantity=data.planned_quantity,
        priority=data.priority,
        status="DRAFT",
        planned_start_date=data.planned_start_date,
        planned_end_date=data.planned_end_date,
        created_by=current_user.id,
    )

    try:
        db.add(production_order)
        db.commit()
        db.refresh(production_order)

    except Exception:
        db.rollback()
        raise

 

    send_email(
        to_email=current_user.email,
        subject="Production Order Created",
        body=(
            f"Hello {current_user.name},\n\n"
            "Your production order has been created successfully.\n\n"
            f"Order Number: {production_order.order_number}\n"
            f"Product: {product.name}\n"
            f"Planned Quantity: {production_order.planned_quantity}\n"
            f"Status: {production_order.status}\n\n"
            "Thank you."
        ),
    )

    return production_order




@router.get(
    "",
    response_model=list[ProductionOrderResponse],
)
def get_production_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(ProductionOrder)

    # Super Admin can see orders from all organizations
    if current_user.role == "super_admin":
        return (
            query
            .order_by(ProductionOrder.id.desc())
            .all()
        )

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
        .order_by(ProductionOrder.id.desc())
        .all()
    )




@router.get(
    "/{order_id}",
    response_model=ProductionOrderResponse,
)
def get_production_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id == order_id
        )
    )

    # Super Admin can access any organization
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    production_order = query.first()

    if not production_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

    return production_order




@router.post("/{order_id}/start")
def start_production_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
 

    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id == order_id
        )
    )

    # Super Admin can start any organization's order
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    order = query.first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

  

    organization_id = order.organization_id

  

    if order.status not in {"DRAFT", "PLANNED"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Cannot start production from status "
                f"{order.status}"
            ),
        )

 

    product = (
        db.query(Product)
        .filter(
            Product.id == order.product_id,
            Product.organization_id == organization_id,
            Product.is_active.is_(True),
        )
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    try:
        

        if order.status == "DRAFT":
            transition_order(
                db=db,
                order=order,
                new_status="PLANNED",
                user=current_user,
                remarks="Production order planned",
            )

   

        transition_order(
            db=db,
            order=order,
            new_status="MATERIAL_CHECK",
            user=current_user,
            remarks="Checking raw material availability",
        )

       

        bom_items = (
            db.query(BillOfMaterial)
            .filter(
                BillOfMaterial.product_id == product.id
            )
            .all()
        )

        if not bom_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "No bill of materials configured "
                    "for this product"
                ),
            )

        

        shortages = []

        for bom in bom_items:

            material = (
                db.query(RawMaterial)
                .filter(
                    RawMaterial.id == bom.material_id,
                    RawMaterial.organization_id
                    == organization_id,
                    RawMaterial.is_active.is_(True),
                )
                .first()
            )

            required_quantity = (
                float(bom.required_quantity)
                * float(order.planned_quantity)
            )

            if (
                not material
                or float(material.current_stock)
                < required_quantity
            ):
                shortages.append(
                    {
                        "material_id": bom.material_id,
                        "required_quantity": required_quantity,
                        "available_quantity": (
                            float(material.current_stock)
                            if material
                            else 0
                        ),
                    }
                )

      

        if shortages:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "message": "Insufficient raw materials",
                    "shortages": shortages,
                },
            )

       

        transition_order(
            db=db,
            order=order,
            new_status="READY",
            user=current_user,
            remarks="All required materials are available",
        )

    

        transition_order(
            db=db,
            order=order,
            new_status="IN_PROGRESS",
            user=current_user,
            remarks="Production started",
        )

        order.actual_start_date = datetime.utcnow()

        db.add(order)
        db.commit()
        db.refresh(order)

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Production order started",
        "order_id": order.id,
        "status": order.status,
        "actual_start_date": order.actual_start_date,
    }




@router.get("/{order_id}/status-history")
def get_production_status_history(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "quality_manager",
        )
    ),
):
    

    query = (
        db.query(ProductionOrder)
        .filter(
            ProductionOrder.id == order_id
        )
    )

    # Super Admin can access any organization
    if current_user.role != "super_admin":

        if current_user.organization_id is None:
            raise HTTPException(
                status_code=400,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            ProductionOrder.organization_id
            == current_user.organization_id
        )

    order = query.first()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Production order not found",
        )

    

    history = (
        db.query(ProductionStatusHistory)
        .filter(
            ProductionStatusHistory.production_order_id
            == order.id
        )
        .order_by(
            ProductionStatusHistory.created_at.asc(),
            ProductionStatusHistory.id.asc(),
        )
        .all()
    )

    return [
        {
            "id": item.id,
            "old_status": item.old_status,
            "new_status": item.new_status,
            "changed_by": item.changed_by,
            "remarks": item.remarks,
            "created_at": item.created_at,
        }
        for item in history
    ]