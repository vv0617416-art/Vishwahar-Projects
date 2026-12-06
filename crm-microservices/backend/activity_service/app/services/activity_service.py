import httpx
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import CUSTOMER_SERVICE_URL
from app.models.activity import CustomerActivity
from app.schemas.activity import ActivityCreate, ActivityUpdate


def validate_customer(
    customer_id: int,
    user_id: int,
    token: str,
) -> None:
    try:
        response = httpx.get(
            f"{CUSTOMER_SERVICE_URL}/customers/{customer_id}",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5.0,
        )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Customer service is unavailable",
        ) from exc

    if response.status_code == status.HTTP_404_NOT_FOUND:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found or access denied",
        )

    if response.status_code in (401, 403):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Customer authorization failed",
        )

    if response.status_code != status.HTTP_200_OK:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to validate customer",
        )

    customer = response.json()

    if customer.get("owner_id") != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found or access denied",
        )


def create_activity(
    data: ActivityCreate,
    user_id: int,
    token: str,
    db: Session,
) -> CustomerActivity:
    validate_customer(data.customer_id, user_id, token)

    activity = CustomerActivity(
        customer_id=data.customer_id,
        user_id=user_id,
        activity_type=data.activity_type,
        subject=data.subject,
        description=data.description,
    )

    db.add(activity)
    db.commit()
    db.refresh(activity)

    return activity


def list_activities(
    customer_id: int,
    user_id: int,
    token: str,
    db: Session,
) -> list[CustomerActivity]:
    validate_customer(customer_id, user_id, token)

    return (
        db.query(CustomerActivity)
        .filter(
            CustomerActivity.customer_id == customer_id,
            CustomerActivity.user_id == user_id,
        )
        .order_by(CustomerActivity.created_at.desc())
        .all()
    )


def update_activity(
    activity_id: int,
    data: ActivityUpdate,
    user_id: int,
    db: Session,
) -> CustomerActivity:
    activity = (
        db.query(CustomerActivity)
        .filter(
            CustomerActivity.id == activity_id,
            CustomerActivity.user_id == user_id,
        )
        .first()
    )

    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found",
        )

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(activity, field, value)

    db.commit()
    db.refresh(activity)

    return activity


def delete_activity(
    activity_id: int,
    user_id: int,
    db: Session,
) -> None:
    activity = (
        db.query(CustomerActivity)
        .filter(
            CustomerActivity.id == activity_id,
            CustomerActivity.user_id == user_id,
        )
        .first()
    )

    if not activity:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found",
        )

    db.delete(activity)
    db.commit()