from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


def _customer_query(db: Session, owner_id: int, role: str, team_member_ids: list[int] | None = None):
    query = db.query(Customer).filter(Customer.is_deleted.is_(False))

    if role == "Sales Manager":
        allowed_owner_ids = list(set([owner_id, *(team_member_ids or [])]))
        query = query.filter(Customer.owner_id.in_(allowed_owner_ids))
    elif role != "Admin":
        query = query.filter(Customer.owner_id == owner_id)

    return query


def create_customer(
    data: CustomerCreate,
    owner_id: int,
    db: Session,
) -> Customer:
    email = str(data.email).strip().lower()

    existing_customer = (
        db.query(Customer)
        .filter(
            Customer.email == email,
            Customer.is_deleted.is_(False),
        )
        .first()
    )

    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A customer with this email already exists",
        )

    customer = Customer(
        name=data.name.strip(),
        email=email,
        phone=data.phone,
        company=data.company,
        industry=data.industry,
        status=data.status,
        owner_id=owner_id,
    )

    try:
        db.add(customer)
        db.commit()
        db.refresh(customer)
        return customer
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create customer",
        )


def get_customers(
    db: Session,
    owner_id: int,
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    status_filter: str | None = None,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> dict:
    query = _customer_query(db, owner_id, role, team_member_ids)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            Customer.name.ilike(term)
            | Customer.email.ilike(term)
            | Customer.company.ilike(term)
        )

    if status_filter:
        query = query.filter(Customer.status == status_filter)

    total = query.count()
    customers = (
        query.order_by(Customer.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": customers,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def get_customer(
    customer_id: int,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Customer:
    customer = (
        _customer_query(db, owner_id, role, team_member_ids)
        .filter(Customer.id == customer_id)
        .first()
    )

    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    return customer


def update_customer(
    customer_id: int,
    data: CustomerUpdate,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Customer:
    customer = get_customer(customer_id, owner_id, db, role, team_member_ids)
    update_data = data.model_dump(exclude_unset=True)

    if "email" in update_data and update_data["email"] is not None:
        email = str(update_data["email"]).strip().lower()

        existing_customer = (
            db.query(Customer)
            .filter(
                Customer.email == email,
                Customer.id != customer_id,
                Customer.is_deleted.is_(False),
            )
            .first()
        )

        if existing_customer:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A customer with this email already exists",
            )

        update_data["email"] = email

    if "name" in update_data and update_data["name"] is not None:
        update_data["name"] = update_data["name"].strip()

    for field, value in update_data.items():
        setattr(customer, field, value)

    try:
        db.commit()
        db.refresh(customer)
        return customer
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update customer",
        )


def delete_customer(
    customer_id: int,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> dict:
    customer = get_customer(customer_id, owner_id, db, role, team_member_ids)
    customer.is_deleted = True

    try:
        db.commit()
        return {"message": "Customer deleted successfully"}
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete customer",
        )
