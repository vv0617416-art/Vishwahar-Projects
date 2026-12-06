from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.contract import Contract
from app.models.proposal import Proposal
from app.models.project import Project
from app.models.user import User
from app.schemas.contract import ContractCreate
from app.core.security import get_current_user
from app.utils.email import send_email


router = APIRouter(
    prefix="/contracts",
    tags=["Contracts"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_contract(
    contract_data: ContractCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can create contracts"
        )

    proposal = db.query(Proposal).filter(
        Proposal.id == contract_data.proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found"
        )

    if proposal.status != "Accepted":
        raise HTTPException(
            status_code=400,
            detail="Only accepted proposal can create contract"
        )

    project = db.query(Project).filter(
        Project.id == proposal.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can create contract"
        )

    existing_contract = db.query(Contract).filter(
        Contract.project_id == project.id
    ).first()

    if existing_contract:
        raise HTTPException(
            status_code=400,
            detail="Contract already exists"
        )

    new_contract = Contract(
        project_id=project.id,
        client_id=project.client_id,
        freelancer_id=proposal.freelancer_id,
        total_amount=proposal.bid_amount,
        start_date=contract_data.start_date,
        end_date=contract_data.end_date,
        status="Active"
    )

    db.add(new_contract)
    db.commit()
    db.refresh(new_contract)

    # Get freelancer
    freelancer = db.query(User).filter(
        User.id == proposal.freelancer_id
    ).first()

    # Freelancer hired email
    if freelancer:
        send_email(
            freelancer.email,
            "Freelancer Hired",
            f"""
Hello {freelancer.full_name},

Congratulations!

You have been hired for the project:

Project: {project.title}
Contract ID: {new_contract.id}
Total Amount: ₹{new_contract.total_amount}
Start Date: {new_contract.start_date}
End Date: {new_contract.end_date}

Please login to your Freelancer Marketplace account
to view the contract and start working on the project.

Thank you.
"""
        )

    return {
        "message": "Contract created successfully",
        "contract_id": new_contract.id
    }