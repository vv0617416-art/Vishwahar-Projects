from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.service import Service
from app.models.user import User
from app.schemas.service import (
    ServiceCreate,
    ServiceUpdate,
    ServiceResponse,
    ServiceListResponse,
)


router = APIRouter(
    prefix="/services",
    tags=["Services"],
)



@router.post(
    "",
    response_model=ServiceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_service(
    data: ServiceCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    existing_service = (
        db.query(Service)
        .filter(Service.name == data.name)
        .first()
    )

    if existing_service:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Service already exists",
        )

    service = Service(
        name=data.name,
        description=data.description,
        price=data.price,
        duration_minutes=data.duration_minutes,
    )

    db.add(service)
    db.commit()
    db.refresh(service)

    return service



@router.get(
    "",
    response_model=ServiceListResponse,
)
def get_services(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Service).filter(
        Service.is_active.is_(True)
    )

    if search:
        query = query.filter(
            Service.name.ilike(f"%{search}%")
        )
    
    total = query.count()

    total_pages = ceil(total / limit) if total > 0 else 0

    services = (
        query
        .order_by(Service.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "items": services,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
    }



@router.get(
    "/{service_id}",
    response_model=ServiceResponse,
)
def get_service(
    service_id: int,
    db: Session = Depends(get_db),
):
    service = (
        db.query(Service)
        .filter(
            Service.id == service_id,
            Service.is_active.is_(True),
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    return service



@router.put(
    "/{service_id}",
    response_model=ServiceResponse,
)
def update_service(
    service_id: int,
    data: ServiceUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    service = (
        db.query(Service)
        .filter(Service.id == service_id)
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    if data.name is not None:
        existing_service = (
            db.query(Service)
            .filter(
                Service.name == data.name,
                Service.id != service_id,
            )
            .first()
        )

        if existing_service:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Service name already exists",
            )

        service.name = data.name

    if data.description is not None:
        service.description = data.description

    if data.price is not None:
        service.price = data.price

    if data.duration_minutes is not None:
        service.duration_minutes = data.duration_minutes

    if data.is_active is not None:
        service.is_active = data.is_active

    db.commit()
    db.refresh(service)

    return service



@router.delete(
    "/{service_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    service = (
        db.query(Service)
        .filter(Service.id == service_id)
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    # Soft delete
    service.is_active = False

    db.commit()

    return None