from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.exam_attempt import ExamAttempt
from app.schemas.exam_attempt import (
    ExamAttemptCreate,
    ExamAttemptResponse,
)
from app.core.permissions import require_role

router = APIRouter(
    prefix="/exam-attempts",
    tags=["Exam Attempts"],
)


@router.get("/", response_model=list[ExamAttemptResponse])
def get_exam_attempts(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    return db.query(ExamAttempt).all()


@router.post("/", response_model=ExamAttemptResponse)
def create_exam_attempt(
    attempt: ExamAttemptCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["student"]))
):
    new_attempt = ExamAttempt(**attempt.model_dump())

    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)

    return new_attempt


@router.get("/{attempt_id}", response_model=ExamAttemptResponse)
def get_exam_attempt(
    attempt_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor", "student"]))
):
    attempt = (
        db.query(ExamAttempt)
        .filter(ExamAttempt.id == attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Exam attempt not found",
        )

    return attempt


@router.delete("/{attempt_id}")
def delete_exam_attempt(
    attempt_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    attempt = (
        db.query(ExamAttempt)
        .filter(ExamAttempt.id == attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Exam attempt not found",
        )

    db.delete(attempt)
    db.commit()

    return {
        "message": "Exam attempt deleted successfully"
    }