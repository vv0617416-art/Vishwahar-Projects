from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
)
from app.services.customer_service import (
    create_customer,
    get_customers,
    get_customer,
    update_customer,
    delete_customer,
)

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.post(
    "/",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_customer_endpoint(
    data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_customer(
        data=data,
        owner_id=current_user.id,
        db=db,
    )


@router.get("/")
def list_customers_endpoint(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
    status_filter: str | None = Query(
        default=None,
        alias="status",
        pattern="^(Active|Inactive)$",
    ),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_customers(
        db=db,
        owner_id=current_user.id,
        page=page,
        page_size=page_size,
        search=search,
        status_filter=status_filter,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer_endpoint(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_customer(
        customer_id=customer_id,
        owner_id=current_user.id,
        db=db,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )


@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer_endpoint(
    customer_id: int,
    data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return update_customer(
        customer_id=customer_id,
        data=data,
        owner_id=current_user.id,
        db=db,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )


@router.delete("/{customer_id}")
def delete_customer_endpoint(
    customer_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return delete_customer(
        customer_id=customer_id,
        owner_id=current_user.id,
        db=db,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )
