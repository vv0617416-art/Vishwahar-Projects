from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app.db.database import SessionLocal

from app.models.deliverable import Deliverable
from app.models.milestone import Milestone
from app.models.contract import Contract
from app.models.project import Project
from app.models.user import User

from app.schemas.deliverable import DeliverableCreate

from app.core.security import get_current_user

from app.utils.email import send_email
from app.utils.cloudinary import upload_file


router = APIRouter(
    prefix="/deliverables",
    tags=["Deliverables"]
)


# --------------------------------------------------
# DATABASE
# --------------------------------------------------

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ==================================================
# UPLOAD DELIVERABLE FILE
# ==================================================

@router.post("/upload")
def upload_deliverable_file(
    milestone_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only freelancer
    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can upload deliverable"
        )

    # Check milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == milestone_id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )

    # Milestone must be funded
    if milestone.status != "Funded":
        raise HTTPException(
            status_code=400,
            detail=f"Milestone is not funded. Current status: {milestone.status}"
        )

    # Check contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )

    # Check freelancer
    if contract.freelancer_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only assigned freelancer can upload"
        )

    # Check file
    if file is None:
        raise HTTPException(
            status_code=400,
            detail="Please select a file"
        )

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="File name is required"
        )

    # Upload to Cloudinary
    try:
        file_url = upload_file(file)

    except Exception as e:
        print("Cloudinary upload error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="File upload failed. Please check Cloudinary configuration."
        )

    return {
        "message": "Deliverable file uploaded successfully",
        "file_name": file.filename,
        "file_url": file_url,
        "milestone_id": milestone_id
    }


# ==================================================
# SUBMIT DELIVERABLE
# ==================================================

@router.post("/")
def submit_deliverable(
    deliverable_data: DeliverableCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only freelancer
    if current_user["role"] != "freelancer":
        raise HTTPException(
            status_code=403,
            detail="Only freelancers can submit deliverables"
        )

    # Check milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == deliverable_data.milestone_id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )

    # Milestone must be funded
    if milestone.status != "Funded":
        raise HTTPException(
            status_code=400,
            detail=f"Milestone is not funded. Current status: {milestone.status}"
        )

    # Check contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )

    # Check assigned freelancer
    if contract.freelancer_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only assigned freelancer can submit"
        )

    # Check file URL
    if not deliverable_data.file_url:
        raise HTTPException(
            status_code=400,
            detail="File URL is required"
        )

    # Change milestone status
    milestone.status = "Submitted"

    # Create deliverable
    new_deliverable = Deliverable(
        milestone_id=milestone.id,
        freelancer_id=current_user["user_id"],
        file_url=deliverable_data.file_url,
        description=deliverable_data.description,
        status="Submitted"
    )

    db.add(new_deliverable)

    db.commit()

    db.refresh(new_deliverable)

    # Find client
    client = db.query(User).filter(
        User.id == contract.client_id
    ).first()

    # Send email
    if client:

        try:

            send_email(
                client.email,
                "Deliverable Submitted",
                f"""
Hello {client.full_name},

A freelancer has submitted a deliverable for your project.

Milestone ID: {milestone.id}
Deliverable ID: {new_deliverable.id}

Description:
{deliverable_data.description}

Please login to your Freelancer Marketplace account
to review the deliverable.

Thank you.
"""
            )

        except Exception as e:

            print("Email error:", str(e))

    return {
        "message": "Deliverable submitted successfully",
        "deliverable_id": new_deliverable.id,
        "milestone_status": milestone.status
    }


# ==================================================
# APPROVE DELIVERABLE
# ==================================================

@router.put("/{deliverable_id}/approve")
def approve_deliverable(
    deliverable_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only client
    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only client can approve"
        )

    # Check deliverable
    deliverable = db.query(Deliverable).filter(
        Deliverable.id == deliverable_id
    ).first()

    if not deliverable:
        raise HTTPException(
            status_code=404,
            detail="Deliverable not found"
        )

    # Check milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == deliverable.milestone_id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )

    # Check contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )

    # Check project owner
    if contract.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot approve this deliverable"
        )

    # Approve deliverable
    deliverable.status = "Approved"

    # Complete milestone
    milestone.status = "Completed"

    # Get all milestones
    all_milestones = db.query(Milestone).filter(
        Milestone.contract_id == contract.id
    ).all()

    # Check all milestones completed
    all_completed = (
        len(all_milestones) > 0
        and all(
            m.status == "Completed"
            for m in all_milestones
        )
    )

    # Get project
    project = db.query(Project).filter(
        Project.id == contract.project_id
    ).first()

    # Complete project
    if project and all_completed:
        project.status = "Completed"

    db.commit()

    # Freelancer email
    freelancer = db.query(User).filter(
        User.id == deliverable.freelancer_id
    ).first()

    if freelancer:

        try:

            send_email(
                freelancer.email,
                "Deliverable Approved",
                f"""
Hello {freelancer.full_name},

Your deliverable has been approved by the client.

Deliverable ID: {deliverable.id}
Milestone ID: {milestone.id}

Status: Approved

The milestone has been marked as Completed.

Thank you.
"""
            )

        except Exception as e:

            print("Email error:", str(e))

    return {
        "message": "Deliverable approved",
        "deliverable_id": deliverable.id,
        "milestone_status": milestone.status,
        "project_status": project.status if project else None
    }


# ==================================================
# REJECT DELIVERABLE
# ==================================================

@router.put("/{deliverable_id}/reject")
def reject_deliverable(
    deliverable_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Only client
    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only client can reject"
        )

    # Check deliverable
    deliverable = db.query(Deliverable).filter(
        Deliverable.id == deliverable_id
    ).first()

    if not deliverable:
        raise HTTPException(
            status_code=404,
            detail="Deliverable not found"
        )

    # Check milestone
    milestone = db.query(Milestone).filter(
        Milestone.id == deliverable.milestone_id
    ).first()

    if not milestone:
        raise HTTPException(
            status_code=404,
            detail="Milestone not found"
        )

    # Check contract
    contract = db.query(Contract).filter(
        Contract.id == milestone.contract_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=404,
            detail="Contract not found"
        )

    # Check project owner
    if contract.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="You cannot reject this deliverable"
        )

    # Reject deliverable
    deliverable.status = "Rejected"

    # Milestone goes back to funded
    milestone.status = "Funded"

    db.commit()

    # Freelancer email
    freelancer = db.query(User).filter(
        User.id == deliverable.freelancer_id
    ).first()

    if freelancer:

        try:

            send_email(
                freelancer.email,
                "Deliverable Rejected",
                f"""
Hello {freelancer.full_name},

Your deliverable has been rejected by the client.

Deliverable ID: {deliverable.id}
Milestone ID: {milestone.id}

Status: Rejected

Please review the client's requirements and
submit the deliverable again.

Thank you.
"""
            )

        except Exception as e:

            print("Email error:", str(e))

    return {
        "message": "Deliverable rejected",
        "deliverable_id": deliverable.id,
        "milestone_status": milestone.status
    }