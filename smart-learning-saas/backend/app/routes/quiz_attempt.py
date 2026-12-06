from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.quiz import Quiz
from app.models.question import Question
from app.models.quiz_attempt import QuizAttempt
from app.models.user import User

from app.schemas.quiz_attempt import QuizSubmit, QuizAttemptResponse

from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/quiz-attempts",
    tags=["Quiz Attempts"],
)


@router.post("/submit", response_model=QuizAttemptResponse)
def submit_quiz(
    data: QuizSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = db.query(Quiz).filter(Quiz.id == data.quiz_id).first()

    if not quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    questions = db.query(Question).filter(
        Question.quiz_id == data.quiz_id
    ).all()

    if not questions:
        raise HTTPException(
            status_code=404,
            detail="No questions found"
        )

    score = 0

    for question in questions:
        answer = next(
            (
                a for a in data.answers
                if a.question_id == question.id
            ),
            None,
        )

        if answer and answer.selected_answer.upper() == question.correct_answer.upper():
            score += 1

    attempt = QuizAttempt(
        quiz_id=data.quiz_id,
        student_id=current_user.id,
        score=score,
        total_questions=len(questions),
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return attempt