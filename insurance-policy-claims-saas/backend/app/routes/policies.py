from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.policy_plan import PolicyPlan
from app.schemas.policy import (
    PolicyPlanCreate,
    PolicyPlanUpdate,
    PolicyPlanResponse
)
from app.core.dependencies import require_roles


router = APIRouter(
    prefix="/policies",
    tags=["Policy Plans"]
)


@router.post(
    "/",
    response_model=PolicyPlanResponse
)
def create_policy_plan(
    data: PolicyPlanCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )

    policy = PolicyPlan(
        company_id=company_id,
        policy_name=data.policy_name,
        category=data.category,
        premium_amount=data.premium_amount,
        coverage_amount=data.coverage_amount,
        duration=data.duration
    )

    db.add(policy)
    db.commit()
    db.refresh(policy)

    return policy


@router.get(
    "/",
    response_model=list[PolicyPlanResponse]
)
def get_policy_plans(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "company_admin",
            "agent",
            "customer"
        )
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="User is not assigned to a company"
        )

    return (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.company_id == company_id
        )
        .order_by(PolicyPlan.id.desc())
        .all()
    )


@router.get(
    "/{policy_id}",
    response_model=PolicyPlanResponse
)
def get_policy_plan(
    policy_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "company_admin",
            "agent",
            "customer"
        )
    )
):

    company_id = current_user["company_id"]

    policy = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_id,
            PolicyPlan.company_id == company_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found"
        )

    return policy


@router.put(
    "/{policy_id}",
    response_model=PolicyPlanResponse
)
def update_policy_plan(
    policy_id: int,
    data: PolicyPlanUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):

    company_id = current_user["company_id"]

    policy = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_id,
            PolicyPlan.company_id == company_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found"
        )

    if data.policy_name is not None:
        policy.policy_name = data.policy_name

    if data.category is not None:
        policy.category = data.category

    if data.premium_amount is not None:
        policy.premium_amount = data.premium_amount

    if data.coverage_amount is not None:
        policy.coverage_amount = data.coverage_amount

    if data.duration is not None:
        policy.duration = data.duration

    db.commit()
    db.refresh(policy)

    return policy