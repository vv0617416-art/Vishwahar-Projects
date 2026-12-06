from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.activity import Activity
from app.schemas.activity import ActivityCreate, ActivityUpdate


def create_activity(
    data: ActivityCreate,
    owner_id: int,
    db: Session,
) -> Activity:
    completed_at = (
        datetime.now(timezone.utc)
        if data.status == "Completed"
        else None
    )

    activity = Activity(
        title=data.title.strip(),
        description=data.description,
        activity_type=data.activity_type,
        status=data.status,
        customer_id=data.customer_id,
        deal_id=data.deal_id,
        owner_id=owner_id,
        scheduled_at=data.scheduled_at,
        completed_at=completed_at,
    )

    try:
        db.add(activity)
        db.commit()
        db.refresh(activity)
        return activity
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create activity",
        )


def _activity_query(
    db: Session,
    owner_id: int,
    role: str,
    team_member_ids: list[int] | None = None,
):
    query = db.query(Activity)

    if role == "Sales Manager":
        allowed_owner_ids = list(set([owner_id, *(team_member_ids or [])]))
        query = query.filter(Activity.owner_id.in_(allowed_owner_ids))
    elif role != "Admin":
        query = query.filter(Activity.owner_id == owner_id)

    return query


def get_activities(
    db: Session,
    owner_id: int,
    role: str = "Sales Representative",
    page: int = 1,
    page_size: int = 10,
    activity_type: str | None = None,
    activity_status: str | None = None,
    customer_id: int | None = None,
    team_member_ids: list[int] | None = None,
) -> dict:
    query = _activity_query(db, owner_id, role, team_member_ids)

    if activity_type:
        query = query.filter(
            Activity.activity_type == activity_type
        )

    if activity_status:
        query = query.filter(
            Activity.status == activity_status
        )

    if customer_id is not None:
        query = query.filter(
            Activity.customer_id == customer_id
        )

    total = query.count()

    activities = (
        query.order_by(Activity.scheduled_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": activities,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def get_activity(
    activity_id: int,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Activity:
    activity = _activity_query(
        db=db,
        owner_id=owner_id,
        role=role,
        team_member_ids=team_member_ids,
    ).filter(Activity.id == activity_id).first()

    if activity is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Activity not found",
        )

    return activity


def update_activity(
    activity_id: int,
    data: ActivityUpdate,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Activity:
    activity = get_activity(
        activity_id=activity_id,
        owner_id=owner_id,
        db=db,
        role=role,
        team_member_ids=team_member_ids,
    )

    update_data = data.model_dump(exclude_unset=True)

    if "title" in update_data and update_data["title"] is not None:
        update_data["title"] = update_data["title"].strip()

    if update_data.get("status") == "Completed":
        if not update_data.get("completed_at"):
            update_data["completed_at"] = datetime.now(timezone.utc)
    elif update_data.get("status") in {"Pending", "Cancelled"}:
        update_data["completed_at"] = None

    for field, value in update_data.items():
        setattr(activity, field, value)

    try:
        db.commit()
        db.refresh(activity)
        return activity
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update activity",
        )
