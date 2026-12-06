from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.membership import MembershipPlan, Membership
from app.models.member import Member
from app.models.user import User
from app.schemas.membership import (
    MembershipPlanCreate,
    MembershipPlanResponse,
    MembershipCreate,
    MembershipResponse
)
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/memberships",
    tags=["Memberships"]
)


@router.post(
    "/plans",
    response_model=MembershipPlanResponse
)
def create_plan(
    data: MembershipPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in ["studio_admin", "super_admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only studio admin can create plans"
        )

    plan = MembershipPlan(
        studio_id=current_user.studio_id,
        name=data.name,
        price=data.price,
        duration_days=data.duration_days,
        max_class_bookings=data.max_class_bookings,
        status=data.status
    )

    db.add(plan)
    db.commit()
    db.refresh(plan)

    return plan


@router.get(
    "/plans",
    response_model=list[MembershipPlanResponse]
)
def get_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":
        return db.query(MembershipPlan).all()

    return db.query(MembershipPlan).filter(
        MembershipPlan.studio_id == current_user.studio_id
    ).all()


@router.post(
    "/",
    response_model=MembershipResponse
)
def create_membership(
    data: MembershipCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in ["studio_admin", "super_admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only studio admin can create memberships"
        )

    member = db.query(Member).filter(
        Member.id == data.member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    if current_user.role != "super_admin":

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Member belongs to another studio"
            )

    plan = db.query(MembershipPlan).filter(
        MembershipPlan.id == data.plan_id
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Membership plan not found"
        )

    if current_user.role != "super_admin":

        if plan.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Plan belongs to another studio"
            )

    membership = Membership(
        member_id=data.member_id,
        plan_id=data.plan_id,
        start_date=data.start_date,
        expiry_date=data.expiry_date,
        status=data.status
    )

    db.add(membership)
    db.commit()
    db.refresh(membership)

    return membership


@router.get(
    "/",
    response_model=list[MembershipResponse]
)
def get_memberships(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(Membership).all()

    memberships = db.query(Membership).join(
        Member
    ).filter(
        Member.studio_id == current_user.studio_id
    ).all()

    return memberships