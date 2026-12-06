from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.subscription import Subscription

from app.core.deps import get_current_user, require_role
from app.core.security import hash_password

from app.schemas.user import UserCreate
from app.services.subscription import PLANS


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)




@router.post("/")
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    

    subscription = db.query(Subscription).filter(
        Subscription.organization_id ==
        current_user.organization_id,
        Subscription.status == "active"
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=400,
            detail="Active subscription required"
        )

   

    plan = PLANS.get(subscription.plan)

    if not plan:
        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan"
        )

   

    allowed_roles = [
        "marketing_manager",
        "client"
    ]

    if data.role not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail="Invalid role"
        )

   

    team_member_count = db.query(User).filter(
        User.organization_id ==
        current_user.organization_id
    ).count()

   

    if plan["team_members"] is not None:

        if team_member_count >= plan["team_members"]:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"{subscription.plan} plan allows only "
                    f"{plan['team_members']} team members"
                )
            )


    existing_user = db.query(User).filter(
        User.email == data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )



    user = User(
        organization_id=current_user.organization_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role,
        is_active=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "User created successfully",
        "user_id": user.id,
        "organization_id": user.organization_id,
        "role": user.role
    }



@router.get("/")
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "organization_admin",
            "marketing_manager"
        )
    )
):

    users = db.query(User).filter(
        User.organization_id ==
        current_user.organization_id
    ).all()

    return users



@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

 

    user = db.query(User).filter(
        User.id == user_id,
        User.organization_id ==
        current_user.organization_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

   
    if user.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own account"
        )

    

    if user.role == "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Super admin cannot be deleted"
        )

    

    try:

        db.delete(user)
        db.commit()

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=400,
            detail=(
                "User cannot be deleted because "
                "this user is linked to other records"
            )
        )

    return {
        "message": "User deleted successfully",
        "user_id": user_id
    }