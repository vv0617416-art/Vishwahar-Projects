from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.customer import (
    CustomerCreate,
    CustomerResponse,
    CustomerUpdate,
)
from app.services.customer_service import (
    create_customer,
    delete_customer,
    get_customer,
    list_customers,
    update_customer,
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
    user_id: int = Depends(get_current_user),
):
    return create_customer(data, user_id, db)


@router.get("/", response_model=list[CustomerResponse])
def list_customers_endpoint(
    search: str | None = Query(default=None, max_length=100),
    customer_status: str | None = Query(
        default=None,
        alias="status",
        pattern="^(active|inactive)$",
    ),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return list_customers(
        owner_id=user_id,
        db=db,
        search=search,
        customer_status=customer_status,
        skip=skip,
        limit=limit,
    )


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer_endpoint(
    customer_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return get_customer(customer_id, user_id, db)


@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer_endpoint(
    customer_id: int,
    data: CustomerUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    return update_customer(customer_id, data, user_id, db)


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer_endpoint(
    customer_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    delete_customer(customer_id, user_id, db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)