from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import admin_required
from app.models.plan import SubscriptionPlan
from app.schemas.plan import (
    PlanCreate,
    PlanUpdate,
    PlanResponse
)

router = APIRouter(
    prefix="/plans",
    tags=["Subscription Plans"]
)


# Admin - Create Plan
@router.post("/", response_model=PlanResponse)
def create_plan(
    data: PlanCreate,
    db: Session = Depends(get_db),
    admin: dict = Depends(admin_required)
):

    existing_plan = db.query(SubscriptionPlan).filter(
        SubscriptionPlan.name == data.name
    ).first()

    if existing_plan:
        raise HTTPException(
            status_code=400,
            detail="Plan name already exists"
        )

    plan = SubscriptionPlan(
        name=data.name,
        description=data.description,
        price=data.price,
        duration=data.duration,
        features=data.features
    )

    db.add(plan)
    db.commit()
    db.refresh(plan)

    return plan


# Customer - View Active Plans
@router.get("/", response_model=list[PlanResponse])
def get_plans(
    db: Session = Depends(get_db)
):

    return db.query(SubscriptionPlan).filter(
        SubscriptionPlan.is_active == True
    ).all()


# View Single Plan
@router.get("/{plan_id}", response_model=PlanResponse)
def get_plan(
    plan_id: int,
    db: Session = Depends(get_db)
):

    plan = db.query(SubscriptionPlan).filter(
        SubscriptionPlan.id == plan_id,
        SubscriptionPlan.is_active == True
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found"
        )

    return plan


# Admin - Update Plan
@router.put("/{plan_id}", response_model=PlanResponse)
def update_plan(
    plan_id: int,
    data: PlanUpdate,
    db: Session = Depends(get_db),
    admin: dict = Depends(admin_required)
):

    plan = db.query(SubscriptionPlan).filter(
        SubscriptionPlan.id == plan_id
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found"
        )

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(plan, key, value)

    db.commit()
    db.refresh(plan)

    return plan


# Admin - Deactivate Plan
@router.patch("/{plan_id}/deactivate")
def deactivate_plan(
    plan_id: int,
    db: Session = Depends(get_db),
    admin: dict = Depends(admin_required)
):

    plan = db.query(SubscriptionPlan).filter(
        SubscriptionPlan.id == plan_id
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Plan not found"
        )

    plan.is_active = False

    db.commit()

    return {
        "message": "Subscription plan deactivated successfully"
    }