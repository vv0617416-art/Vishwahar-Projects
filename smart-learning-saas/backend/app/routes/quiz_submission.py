from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.quiz_attempt import QuizAttempt
from app.models.question import Question
from app.models.quiz_submission import QuizSubmission
from app.models.user import User
from app.schemas.quiz_submission import (
    QuizSubmissionCreate,
    QuizSubmissionResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/quiz-submissions",
    tags=["Quiz Submissions"],
)


@router.post("/", response_model=QuizSubmissionResponse)
def create_quiz_submission(
    submission: QuizSubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == submission.attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Quiz attempt not found"
        )

    question = db.query(Question).filter(
        Question.id == submission.question_id
    ).first()

    if not question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    quiz_submission = QuizSubmission(
        attempt_id=submission.attempt_id,
        question_id=submission.question_id,
        selected_answer=submission.selected_answer
    )

    db.add(quiz_submission)
    db.commit()
    db.refresh(quiz_submission)

    # Auto Score Calculation
    submissions = db.query(QuizSubmission).filter(
        QuizSubmission.attempt_id == submission.attempt_id
    ).all()

    score = 0

    for item in submissions:
        db_question = db.query(Question).filter(
            Question.id == item.question_id
        ).first()

        if db_question and item.selected_answer == db_question.correct_answer:
            score += 1

    attempt.score = score
    db.commit()
    db.refresh(attempt)

    return quiz_submission


@router.get("/", response_model=list[QuizSubmissionResponse])
def get_quiz_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    return db.query(QuizSubmission).all()


@router.get("/{submission_id}", response_model=QuizSubmissionResponse)
def get_quiz_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = db.query(QuizSubmission).filter(
        QuizSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Quiz submission not found"
        )

    return submission


@router.put("/{submission_id}", response_model=QuizSubmissionResponse)
def update_quiz_submission(
    submission_id: int,
    updated_submission: QuizSubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    submission = db.query(QuizSubmission).filter(
        QuizSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Quiz submission not found"
        )

    submission.attempt_id = updated_submission.attempt_id
    submission.question_id = updated_submission.question_id
    submission.selected_answer = updated_submission.selected_answer

    db.commit()
    db.refresh(submission)

    
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == submission.attempt_id
    ).first()

    submissions = db.query(QuizSubmission).filter(
        QuizSubmission.attempt_id == submission.attempt_id
    ).all()

    score = 0

    for item in submissions:
        db_question = db.query(Question).filter(
            Question.id == item.question_id
        ).first()

        if db_question and item.selected_answer == db_question.correct_answer:
            score += 1

    attempt.score = score
    db.commit()
    db.refresh(attempt)

    return submission


@router.delete("/{submission_id}")
def delete_quiz_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    submission = db.query(QuizSubmission).filter(
        QuizSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Quiz submission not found"
        )

    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == submission.attempt_id
    ).first()

    db.delete(submission)
    db.commit()

    if attempt:
        submissions = db.query(QuizSubmission).filter(
            QuizSubmission.attempt_id == attempt.id
        ).all()

        score = 0

        for item in submissions:
            db_question = db.query(Question).filter(
                Question.id == item.question_id
            ).first()

            if (
                db_question
                and item.selected_answer == db_question.correct_answer
            ):
                score += 1

        attempt.score = score
        db.commit()

    return {
        "message": "Quiz submission deleted successfully"
    }