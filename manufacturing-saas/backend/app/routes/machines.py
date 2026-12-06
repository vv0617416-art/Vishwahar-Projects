from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    status,
)
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.db.database import get_db
from app.models.machine import Machine
from app.models.user import User
from app.models.organization import Organization
from app.schemas.machine import (
    MachineCreate,
    MachineResponse,
    MachineUpdate,
)
from app.services.cloud_storage import upload_document


router = APIRouter(
    prefix="/machines",
    tags=["Machines"],
)



@router.get(
    "",
    response_model=list[MachineResponse],
)
def get_machines(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Machine)

    if current_user.role != "super_admin":
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Machine.organization_id == current_user.organization_id
        )

    return query.all()



@router.post(
    "",
    response_model=MachineResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_machine(
    data: MachineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    
    if current_user.role == "super_admin":
        organization_id = data.organization_id
    else:
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not assigned to an organization",
            )

        organization_id = current_user.organization_id

        if data.organization_id != organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot create machine for another organization",
            )

    # Verify organization exists
    organization = db.query(Organization).filter(
        Organization.id == organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )

    # Check duplicate machine code within organization
    existing_machine = db.query(Machine).filter(
        Machine.organization_id == organization_id,
        Machine.machine_code == data.machine_code,
    ).first()

    if existing_machine:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Machine code already exists",
        )

    machine = Machine(
        organization_id=organization_id,
        machine_name=data.machine_name,
        machine_code=data.machine_code,
        machine_type=data.machine_type,
        status=data.status,
        last_maintenance_date=data.last_maintenance_date,
        next_maintenance_date=data.next_maintenance_date,
    )

    try:
        db.add(machine)
        db.commit()
        db.refresh(machine)
        return machine

    except Exception:
        db.rollback()
        raise



@router.put(
    "/{machine_id}",
    response_model=MachineResponse,
)
def update_machine(
    machine_id: int,
    data: MachineUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
        )
    ),
):
    query = db.query(Machine).filter(
        Machine.id == machine_id
    )

    if current_user.role != "super_admin":
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Machine.organization_id == current_user.organization_id
        )

    machine = query.first()

    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Machine not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    # Prevent moving machine to another organization
    update_data.pop("organization_id", None)

    for field, value in update_data.items():
        setattr(machine, field, value)

    try:
        db.commit()
        db.refresh(machine)
        return machine

    except Exception:
        db.rollback()
        raise



@router.get("/maintenance-required")
def get_maintenance_required(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "inventory_manager",
        )
    ),
):
    today = date.today()

    query = db.query(Machine).filter(
        Machine.next_maintenance_date.isnot(None),
        Machine.next_maintenance_date <= today,
    )

    if current_user.role != "super_admin":
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Machine.organization_id == current_user.organization_id
        )

    machines = query.all()

    return [
        {
            "machine_id": machine.id,
            "machine_name": machine.machine_name,
            "machine_code": machine.machine_code,
            "status": machine.status,
            "next_maintenance_date": machine.next_maintenance_date,
            "maintenance_overdue": (
                machine.next_maintenance_date < today
            ),
        }
        for machine in machines
    ]


@router.post("/{machine_id}/upload-maintenance-document")
async def upload_maintenance_document(
    machine_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles(
            "super_admin",
            "production_manager",
            "inventory_manager",
        )
    ),
):
    query = db.query(Machine).filter(
        Machine.id == machine_id
    )

    if current_user.role != "super_admin":
        if current_user.organization_id is None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User is not assigned to an organization",
            )

        query = query.filter(
            Machine.organization_id == current_user.organization_id
        )

    machine = query.first()

    if not machine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Machine not found",
        )

    result = await upload_document(
        file=file,
        folder="manufacturing_saas/maintenance_documents",
    )

    document_url = result.get("url")

    if not document_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Document upload failed",
        )

    try:
        machine.maintenance_document_url = document_url
        db.commit()
        db.refresh(machine)

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Maintenance document uploaded successfully",
        "machine_id": machine.id,
        "maintenance_document_url": machine.maintenance_document_url,
    }