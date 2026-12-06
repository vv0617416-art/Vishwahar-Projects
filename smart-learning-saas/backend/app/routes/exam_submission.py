from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.exam_submission import ExamSubmission
from app.schemas.exam_submission import (
    ExamSubmissionCreate,
    ExamSubmissionUpdate,
    ExamSubmissionResponse,
)
from app.core.permissions import require_role

router = APIRouter(
    prefix="/exam-submissions",
    tags=["Exam Submissions"],
)


@router.get("/", response_model=list[ExamSubmissionResponse])
def get_exam_submissions(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    return db.query(ExamSubmission).all()


@router.post("/", response_model=ExamSubmissionResponse)
def create_exam_submission(
    submission: ExamSubmissionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["student"]))
):
    new_submission = ExamSubmission(**submission.model_dump())

    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)

    return new_submission


@router.get("/{submission_id}", response_model=ExamSubmissionResponse)
def get_exam_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor", "student"]))
):
    submission = (
        db.query(ExamSubmission)
        .filter(ExamSubmission.id == submission_id)
        .first()
    )

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Submission not found",
        )

    return submission


@router.put("/{submission_id}", response_model=ExamSubmissionResponse)
def update_exam_submission(
    submission_id: int,
    data: ExamSubmissionUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["student"]))
):
    submission = (
        db.query(ExamSubmission)
        .filter(ExamSubmission.id == submission_id)
        .first()
    )

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Submission not found",
        )

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(submission, key, value)

    db.commit()
    db.refresh(submission)

    return submission


@router.delete("/{submission_id}")
def delete_exam_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    submission = (
        db.query(ExamSubmission)
        .filter(ExamSubmission.id == submission_id)
        .first()
    )

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Submission not found",
        )

    db.delete(submission)
    db.commit()

    return {
        "message": "Submission deleted successfully"
    }