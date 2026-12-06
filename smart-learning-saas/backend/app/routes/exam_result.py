from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.exam_attempt import ExamAttempt
from app.models.exam_submission import ExamSubmission
from app.models.exam_question import ExamQuestion

from app.schemas.exam_result import ExamResultResponse
from app.core.permissions import require_role

router = APIRouter(
    prefix="/exam-results",
    tags=["Exam Results"],
)


@router.get("/{attempt_id}", response_model=ExamResultResponse)
def get_exam_result(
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
            detail="Exam attempt not found"
        )

    submissions = (
        db.query(ExamSubmission)
        .filter(
            ExamSubmission.attempt_id == attempt_id
        )
        .all()
    )

    score = 0
    total_marks = 0

    for submission in submissions:

        question = (
            db.query(ExamQuestion)
            .filter(
                ExamQuestion.id == submission.question_id
            )
            .first()
        )

        if not question:
            continue

        total_marks += question.marks

        if submission.selected_answer == question.correct_answer:
            score += question.marks

    percentage = 0

    if total_marks > 0:
        percentage = (score / total_marks) * 100

    attempt.score = score
    attempt.total_marks = total_marks
    attempt.percentage = percentage

    db.commit()
    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "exam_id": attempt.exam_id,
        "student_id": attempt.student_id,
        "score": score,
        "total_marks": total_marks,
        "percentage": percentage,
    }