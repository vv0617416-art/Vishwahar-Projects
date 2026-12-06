from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.quiz import Quiz
from app.models.lesson import Lesson
from app.models.user import User
from app.schemas.quiz import QuizCreate, QuizResponse

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/quizzes",
    tags=["Quizzes"],
)


@router.post("/", response_model=QuizResponse)
def create_quiz(
    quiz: QuizCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    lesson = db.query(Lesson).filter(Lesson.id == quiz.lesson_id).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    db_quiz = Quiz(**quiz.model_dump())

    db.add(db_quiz)
    db.commit()
    db.refresh(db_quiz)

    return db_quiz


@router.get("/", response_model=list[QuizResponse])
def get_quizzes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Quiz).all()


@router.get("/{quiz_id}", response_model=QuizResponse)
def get_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if not quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    return quiz


@router.put("/{quiz_id}", response_model=QuizResponse)
def update_quiz(
    quiz_id: int,
    quiz: QuizCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if not db_quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    lesson = db.query(Lesson).filter(Lesson.id == quiz.lesson_id).first()

    if not lesson:
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    db_quiz.lesson_id = quiz.lesson_id
    db_quiz.title = quiz.title

    db.commit()
    db.refresh(db_quiz)

    return db_quiz


@router.delete("/{quiz_id}")
def delete_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if not db_quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    db.delete(db_quiz)
    db.commit()

    return {
        "message": "Quiz deleted successfully"
    }