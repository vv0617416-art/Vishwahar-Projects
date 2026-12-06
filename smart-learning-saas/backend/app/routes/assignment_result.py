from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.assignment_submission import AssignmentSubmission
from app.models.user import User

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/assignment-results",
    tags=["Assignment Results"],
)


@router.get("/{submission_id}")
def get_assignment_result(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin", "instructor", "student"])

    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Assignment submission not found"
        )

    return {
        "submission_id": submission.id,
        "assignment_id": submission.assignment_id,
        "student_id": submission.student_id,
        "submission_text": submission.submission_text,
        "grade": submission.grade,
        "submitted_at": submission.submitted_at,
    }