from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.proposal import Proposal
from app.models.project import Project
from app.models.user import User
from app.schemas.proposal import ProposalCreate
from app.core.security import get_current_user
from app.utils.email import send_email


router = APIRouter(
    prefix="/proposals",
    tags=["Proposals"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# Create Proposal
@router.post("/")
def create_proposal(
    proposal: ProposalCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can submit proposals"
        )

    project = db.query(Project).filter(
        Project.id == proposal.project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.status in ["Closed", "Cancelled", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot submit proposal to this project"
        )

    existing = db.query(Proposal).filter(
        Proposal.project_id == proposal.project_id,
        Proposal.freelancer_id == current_user["user_id"]
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="You already submitted a proposal"
        )

    new_proposal = Proposal(
        project_id=proposal.project_id,
        freelancer_id=current_user["user_id"],
        bid_amount=proposal.bid_amount,
        estimated_days=proposal.estimated_days,
        cover_letter=proposal.cover_letter,
        status="Pending"
    )

    db.add(new_proposal)
    db.commit()
    db.refresh(new_proposal)

    # Email to Client
    client = db.query(User).filter(
        User.id == project.client_id
    ).first()

    if client:
        send_email(
            client.email,
            "New Proposal Received",
            f"""
Hello {client.full_name},

You have received a new proposal for your project.

Project: {project.title}
Proposal Amount: ₹{proposal.bid_amount}
Estimated Days: {proposal.estimated_days}

Please login to your Freelancer Marketplace account
to review the proposal.

Thank you.
"""
        )

    return {
        "message": "Proposal submitted successfully",
        "proposal_id": new_proposal.id
    }


# Get All Proposals for a Project
@router.get("/project/{project_id}")
def get_project_proposals(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can view proposals"
        )

    proposals = db.query(Proposal).filter(
        Proposal.project_id == project_id
    ).all()

    return proposals


# Accept Proposal
@router.put("/{proposal_id}/accept")
def accept_proposal(
    proposal_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can accept proposals"
        )

    proposal = db.query(Proposal).filter(
        Proposal.id == proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found"
        )

    project = db.query(Project).filter(
        Project.id == proposal.project_id
    ).first()

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can accept proposal"
        )

    if proposal.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending proposal can be accepted"
        )

    proposal.status = "Accepted"
    project.status = "In Progress"

    db.commit()

    # Email to Freelancer
    freelancer = db.query(User).filter(
        User.id == proposal.freelancer_id
    ).first()

    if freelancer:
        send_email(
            freelancer.email,
            "Proposal Accepted",
            f"""
Hello {freelancer.full_name},

Congratulations!

Your proposal for the project "{project.title}"
has been accepted by the client.

Project: {project.title}
Bid Amount: ₹{proposal.bid_amount}
Estimated Days: {proposal.estimated_days}

Please login to your Freelancer Marketplace account
for further details.

Thank you.
"""
        )

    return {
        "message": "Proposal accepted successfully"
    }


# Reject Proposal
@router.put("/{proposal_id}/reject")
def reject_proposal(
    proposal_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can reject proposals"
        )

    proposal = db.query(Proposal).filter(
        Proposal.id == proposal_id
    ).first()

    if not proposal:
        raise HTTPException(
            status_code=404,
            detail="Proposal not found"
        )

    project = db.query(Project).filter(
        Project.id == proposal.project_id
    ).first()

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can reject proposal"
        )

    if proposal.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending proposal can be rejected"
        )

    proposal.status = "Rejected"

    db.commit()

    # Email to Freelancer
    freelancer = db.query(User).filter(
        User.id == proposal.freelancer_id
    ).first()

    if freelancer:
        send_email(
            freelancer.email,
            "Proposal Rejected",
            f"""
Hello {freelancer.full_name},

Your proposal for the project "{project.title}"
has been rejected by the client.

Thank you for your interest.

Please continue exploring other projects
in the Freelancer Marketplace.

Thank you.
"""
        )

    return {
        "message": "Proposal rejected successfully"
    }