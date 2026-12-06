from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.schemas.deal import DealCreate, DealUpdate, DealResponse
from app.services.sales_service import (
    create_deal,
    get_deals,
    get_deal,
    update_deal,
)

router = APIRouter(prefix="/deals", tags=["Sales Pipeline"])


@router.post(
    "/",
    response_model=DealResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_deal_endpoint(
    data: DealCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return create_deal(data=data, owner_id=current_user.id, db=db)


@router.get("/")
def list_deals_endpoint(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    stage: str | None = Query(
        default=None,
        pattern="^(Lead|Qualified|Proposal|Negotiation|Won|Lost)$",
    ),
    customer_id: int | None = Query(default=None, gt=0),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_deals(
        db=db,
        owner_id=current_user.id,
        page=page,
        page_size=page_size,
        stage=stage,
        customer_id=customer_id,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )


@router.get("/{deal_id}", response_model=DealResponse)
def get_deal_endpoint(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_deal(
        deal_id=deal_id,
        owner_id=current_user.id,
        db=db,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )


@router.put("/{deal_id}", response_model=DealResponse)
def update_deal_endpoint(
    deal_id: int,
    data: DealUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return update_deal(
        deal_id=deal_id,
        data=data,
        owner_id=current_user.id,
        db=db,
        role=current_user.role,
        team_member_ids=current_user.team_member_ids,
    )
