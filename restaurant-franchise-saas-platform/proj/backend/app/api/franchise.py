from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.deps import get_current_user
from app.models.franchise import Franchise
from app.schemas.franchise import FranchiseCreate

router = APIRouter(
    prefix="/franchise",
    tags=["Franchise"]
)


@router.post("/create")
def create_franchise(
    franchise: FranchiseCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    new_franchise = Franchise(
        owner_id=current_user["user_id"],
        franchise_name=franchise.franchise_name,
        subscription_plan=franchise.subscription_plan
    )

    db.add(new_franchise)
    db.commit()
    db.refresh(new_franchise)

    return {
        "message": "Franchise created successfully",
        "data": new_franchise
    }


@router.get("/my-franchise")
def my_franchise(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    franchise = db.query(
        Franchise
    ).filter(
        Franchise.owner_id ==
        current_user["user_id"]
    ).all()

    return franchise