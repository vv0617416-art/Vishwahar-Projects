from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


def create_customer(
    data: CustomerCreate,
    owner_id: int,
    db: Session,
) -> Customer:
    email = str(data.email).lower()

    existing = (
        db.query(Customer)
        .filter(
            Customer.owner_id == owner_id,
            Customer.email == email,
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a customer with this email",
        )

    customer = Customer(
        name=data.name,
        email=email,
        phone=data.phone,
        company=data.company,
        status=data.status,
        owner_id=owner_id,
    )

    db.add(customer)
    db.commit()
    db.refresh(customer)

    return customer


def list_customers(
    owner_id: int,
    db: Session,
    search: str | None = None,
    customer_status: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> list[Customer]:
    query = db.query(Customer).filter(Customer.owner_id == owner_id)

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (Customer.name.ilike(search_term))
            | (Customer.email.ilike(search_term))
        )

    if customer_status:
        query = query.filter(Customer.status == customer_status)

    return (
        query.order_by(Customer.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_customer(
    customer_id: int,
    owner_id: int,
    db: Session,
) -> Customer:
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == customer_id,
            Customer.owner_id == owner_id,
        )
        .first()
    )

    if not customer:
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
) -> Customer:
    customer = get_customer(customer_id, owner_id, db)

    updates = data.model_dump(exclude_unset=True)

    if "email" in updates and updates["email"] is not None:
        email = str(updates["email"]).lower()

        existing = (
            db.query(Customer)
            .filter(
                Customer.owner_id == owner_id,
                Customer.email == email,
                Customer.id != customer_id,
            )
            .first()
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already have a customer with this email",
            )

        updates["email"] = email

    for field, value in updates.items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)

    return customer


def delete_customer(
    customer_id: int,
    owner_id: int,
    db: Session,
) -> dict:
    customer = get_customer(customer_id, owner_id, db)

    db.delete(customer)
    db.commit()

    return {"message": "Customer deleted successfully"}