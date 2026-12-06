from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.work_order import WorkOrder
from app.models.service_appointment import ServiceAppointment
from app.models.mechanic import Mechanic
from app.schemas.work_order import (
    WorkOrderCreate,
    WorkOrderUpdate
)

from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/work-orders",
    tags=["Work Orders"]
)


@router.post("/")
def create_work_order(
    work_order: WorkOrderCreate,
    db: Session = Depends(get_db)
):
    appointment = db.query(ServiceAppointment).filter(
        ServiceAppointment.id == work_order.appointment_id
    ).first()

    if not appointment:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found"
        )

    mechanic = db.query(Mechanic).filter(
        Mechanic.id == work_order.mechanic_id
    ).first()

    if not mechanic:
        raise HTTPException(
            status_code=404,
            detail="Mechanic not found"
        )

    new_work_order = WorkOrder(
        appointment_id=work_order.appointment_id,
        mechanic_id=work_order.mechanic_id,
        estimated_cost=work_order.estimated_cost,
        actual_cost=None,
        notes=work_order.notes,
        status="Assigned"
    )

    db.add(new_work_order)
    db.commit()
    db.refresh(new_work_order)

    return {
        "message": "Work Order created successfully",
        "id": new_work_order.id
    }


@router.get("/my-work-orders")
def get_my_work_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "mechanic":
        raise HTTPException(
            status_code=403,
            detail="Only mechanics can access this endpoint"
        )

    mechanic = db.query(Mechanic).filter(
        Mechanic.user_id == current_user.id
    ).first()

    if not mechanic:
        raise HTTPException(
            status_code=404,
            detail="Mechanic profile not found"
        )

    work_orders = db.query(WorkOrder).filter(
        WorkOrder.mechanic_id == mechanic.id
    ).all()

    return work_orders


@router.get("/")
def get_all_work_orders(db: Session = Depends(get_db)):
    return db.query(WorkOrder).all()


@router.get("/{work_order_id}")
def get_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found"
        )

    return work_order


@router.put("/{work_order_id}")
def update_work_order(
    work_order_id: int,
    updated_work_order: WorkOrderUpdate,
    db: Session = Depends(get_db)
):
    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found"
        )

    if updated_work_order.mechanic_id is not None:
        mechanic = db.query(Mechanic).filter(
            Mechanic.id == updated_work_order.mechanic_id
        ).first()

        if not mechanic:
            raise HTTPException(
                status_code=404,
                detail="Mechanic not found"
            )

        work_order.mechanic_id = updated_work_order.mechanic_id

    if updated_work_order.estimated_cost is not None:
        work_order.estimated_cost = updated_work_order.estimated_cost

    work_order.actual_cost = updated_work_order.actual_cost
    work_order.notes = updated_work_order.notes
    work_order.status = updated_work_order.status

    db.commit()
    db.refresh(work_order)

    return {
        "message": "Work Order updated successfully"
    }


@router.delete("/{work_order_id}")
def delete_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):

    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if not work_order:
        raise HTTPException(
            status_code=404,
            detail="Work Order not found"
        )

    db.delete(work_order)
    db.commit()

    return {
        "message": "Work Order deleted successfully"
    }