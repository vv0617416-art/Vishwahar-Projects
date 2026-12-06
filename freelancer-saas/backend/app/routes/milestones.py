from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.milestone import Milestone
from app.models.contract import Contract
from app.schemas.milestone import MilestoneCreate
from app.core.security import get_current_user

router = APIRouter(
    prefix="/milestones",
    tags=["Milestones"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_milestone(
    milestone_data: MilestoneCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can create milestones"
        )

    contract = db.query(Contract).filter(
        Contract.id == milestone_data.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )

    if contract.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only contract owner can create milestone"
        )

    new_milestone = Milestone(
        contract_id=milestone_data.contract_id,
        title=milestone_data.title,
        description=milestone_data.description,
        amount=milestone_data.amount,
        due_date=milestone_data.due_date,
        status="Pending"
    )

    db.add(new_milestone)
    db.commit()
    db.refresh(new_milestone)

    return {
        "message": "Milestone created successfully",
        "milestone_id": new_milestone.id
    }