from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.review import Review
from app.models.project import Project
from app.models.contract import Contract
from app.models.user import User
from app.core.security import get_current_user, check_role
from app.schemas.review import ReviewCreate

router = APIRouter(prefix="/reviews", tags=["Reviews"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_role("client", current_user)

    project = db.query(Project).filter(
        Project.id == data.project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if project.client_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not your project")

    if project.status != "Completed":
        raise HTTPException(
            status_code=400,
            detail="Review allowed only after project completion"
        )

    contract = db.query(Contract).filter(
        Contract.project_id == data.project_id,
        Contract.freelancer_id == data.freelancer_id
    ).first()

    if not contract:
        raise HTTPException(
            status_code=400,
            detail="Freelancer was not hired for this project"
        )

    existing = db.query(Review).filter(
        Review.project_id == data.project_id,
        Review.client_id == current_user["user_id"],
        Review.freelancer_id == data.freelancer_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Review already submitted"
        )

    if data.rating < 1 or data.rating > 5:
        raise HTTPException(
            status_code=400,
            detail="Rating must be between 1 and 5"
        )

    review = Review(
        project_id=data.project_id,
        client_id=current_user["user_id"],
        freelancer_id=data.freelancer_id,
        rating=data.rating,
        comment=data.comment
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return {
        "message": "Review submitted successfully",
        "review_id": review.id
    }