from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.deal import Deal
from app.schemas.deal import DealCreate, DealUpdate


def _deal_query(db: Session, owner_id: int, role: str, team_member_ids: list[int] | None = None):
    query = db.query(Deal)

    if role == "Sales Manager":
        allowed_owner_ids = list(set([owner_id, *(team_member_ids or [])]))
        query = query.filter(Deal.owner_id.in_(allowed_owner_ids))
    elif role != "Admin":
        query = query.filter(Deal.owner_id == owner_id)

    return query


def create_deal(
    data: DealCreate,
    owner_id: int,
    db: Session,
) -> Deal:
    deal = Deal(
        title=data.title.strip(),
        description=data.description,
        customer_id=data.customer_id,
        owner_id=owner_id,
        value=data.value,
        stage=data.stage,
        expected_close_date=data.expected_close_date,
    )

    try:
        db.add(deal)
        db.commit()
        db.refresh(deal)
        return deal
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create deal",
        )


def get_deals(
    db: Session,
    owner_id: int,
    page: int = 1,
    page_size: int = 10,
    stage: str | None = None,
    customer_id: int | None = None,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> dict:
    query = _deal_query(db, owner_id, role, team_member_ids)

    if stage:
        query = query.filter(Deal.stage == stage)

    if customer_id:
        query = query.filter(Deal.customer_id == customer_id)

    total = query.count()
    deals = (
        query.order_by(Deal.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "items": deals,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


def get_deal(
    deal_id: int,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Deal:
    deal = _deal_query(db, owner_id, role, team_member_ids).filter(
        Deal.id == deal_id
    ).first()

    if deal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deal not found",
        )

    return deal


def update_deal(
    deal_id: int,
    data: DealUpdate,
    owner_id: int,
    db: Session,
    role: str = "Sales Representative",
    team_member_ids: list[int] | None = None,
) -> Deal:
    deal = get_deal(deal_id, owner_id, db, role, team_member_ids)
    update_data = data.model_dump(exclude_unset=True)

    if "title" in update_data and update_data["title"] is not None:
        update_data["title"] = update_data["title"].strip()

    for field, value in update_data.items():
        setattr(deal, field, value)

    try:
        db.commit()
        db.refresh(deal)
        return deal
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update deal",
        )
