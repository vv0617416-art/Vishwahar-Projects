from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.core.deps import get_current_user
from app.core.roles import require_role

from app.models.franchise import Franchise
from app.models.branch import Branch

from app.schemas.branch import BranchCreate

router = APIRouter(
    prefix="/branch",
    tags=["Branch"]
)


@router.post("/create")
def create_branch(
    branch: BranchCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["franchise_owner"]
    )

    franchise = db.query(
        Franchise
    ).filter(
        Franchise.owner_id ==
        current_user["user_id"]
    ).first()

    if not franchise:
        raise HTTPException(
            status_code=404,
            detail="Franchise not found"
        )

    new_branch = Branch(
        franchise_id=franchise.id,
        branch_name=branch.branch_name,
        address=branch.address,
        phone=branch.phone
    )

    db.add(new_branch)
    db.commit()
    db.refresh(new_branch)

    return {
        "message": "Branch created successfully",
        "data": new_branch
    }


@router.get("/all")
def get_all_branches(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    require_role(
        current_user,
        ["franchise_owner"]
    )

    franchise = db.query(
        Franchise
    ).filter(
        Franchise.owner_id ==
        current_user["user_id"]
    ).first()

    if not franchise:
        raise HTTPException(
            status_code=404,
            detail="Franchise not found"
        )

    branches = db.query(
        Branch
    ).filter(
        Branch.franchise_id ==
        franchise.id
    ).all()

    return branches