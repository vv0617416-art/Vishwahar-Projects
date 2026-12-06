from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db
from app.models.machine import Machine
from app.models.machine_assignment import MachineAssignment
from app.models.production_batch import ProductionBatch
from app.models.production_order import ProductionOrder
from app.models.user import User
from app.schemas.machine_assignment import MachineAssignmentCreate


router = APIRouter(
    prefix="/batches",
    tags=["Machine Assignment"],
)


@router.post(
    "/{batch_id}/assign-machine",
    status_code=status.HTTP_201_CREATED,
)
def assign_machine(
    batch_id: int,
    data: MachineAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    # 1. Get batch and verify organization
    batch = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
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

    # 2. Check batch status
    if batch.status not in ("PENDING", "IN_PROGRESS"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine cannot be assigned to this batch status",
        )

    # 3. Get machine from the same organization
    machine = (
        db.query(Machine)
        .filter(
            Machine.id == data.machine_id,
            Machine.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Machine not found",
        )

    # 4. Check machine status
    if machine.status == "MAINTENANCE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine is under maintenance",
        )

    if machine.status == "OFFLINE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine is offline",
        )

    # 5. Check overdue maintenance
    if (
        machine.next_maintenance_date
        and machine.next_maintenance_date < date.today()
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine maintenance is overdue",
        )

    # 6. Check whether machine is already assigned
    active_assignment = (
        db.query(MachineAssignment)
        .filter(
            MachineAssignment.machine_id == machine.id,
            MachineAssignment.ended_at.is_(None),
        )
        .first()
    )

    if active_assignment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine is already running another batch",
        )

    # 7. Create machine assignment
    assignment = MachineAssignment(
        production_batch_id=batch.id,
        machine_id=machine.id,
        started_at=datetime.utcnow(),
    )

    machine.status = "RUNNING"

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return {
        "message": "Machine assigned successfully",
        "assignment_id": assignment.id,
        "batch_id": batch.id,
        "machine_id": machine.id,
    }
@router.post("/{batch_id}/end-machine")
def end_machine_assignment(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    # 1. Verify batch belongs to user's organization
    batch = (
        db.query(ProductionBatch)
        .join(
            ProductionOrder,
            ProductionBatch.production_order_id == ProductionOrder.id,
        )
        .filter(
            ProductionBatch.id == batch_id,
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

    # 2. Find active machine assignment
    assignment = (
        db.query(MachineAssignment)
        .filter(
            MachineAssignment.production_batch_id == batch.id,
            MachineAssignment.ended_at.is_(None),
        )
        .first()
    )

    if not assignment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active machine assignment not found",
        )

    # 3. Get assigned machine
    machine = (
        db.query(Machine)
        .filter(
            Machine.id == assignment.machine_id,
            Machine.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Machine not found",
        )

    # 4. End assignment
    assignment.ended_at = datetime.utcnow()

    # 5. Reset machine status
    machine.status = "IDLE"

    db.commit()
    db.refresh(assignment)

    return {
        "message": "Machine assignment ended successfully",
        "assignment_id": assignment.id,
        "batch_id": batch.id,
        "machine_id": machine.id,
        "ended_at": assignment.ended_at,
        "machine_status": machine.status,
    }