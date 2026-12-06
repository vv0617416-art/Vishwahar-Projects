from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.question import Question
from app.models.quiz import Quiz
from app.models.user import User
from app.schemas.question import QuestionCreate, QuestionResponse

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/questions",
    tags=["Questions"],
)


@router.post("/", response_model=QuestionResponse)
def create_question(
    question: QuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    quiz = db.query(Quiz).filter(Quiz.id == question.quiz_id).first()

    if not quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    db_question = Question(**question.model_dump())

    db.add(db_question)
    db.commit()
    db.refresh(db_question)

    return db_question


@router.get("/", response_model=list[QuestionResponse])
def get_questions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Question).all()


@router.get("/{question_id}", response_model=QuestionResponse)
def get_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = db.query(Question).filter(Question.id == question_id).first()

    if not question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return question


@router.put("/{question_id}", response_model=QuestionResponse)
def update_question(
    question_id: int,
    question: QuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_question = db.query(Question).filter(Question.id == question_id).first()

    if not db_question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    quiz = db.query(Quiz).filter(Quiz.id == question.quiz_id).first()

    if not quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found"
        )

    db_question.quiz_id = question.quiz_id
    db_question.question = question.question
    db_question.option_a = question.option_a
    db_question.option_b = question.option_b
    db_question.option_c = question.option_c
    db_question.option_d = question.option_d
    db_question.correct_answer = question.correct_answer

    db.commit()
    db.refresh(db_question)

    return db_question


@router.delete("/{question_id}")
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    db_question = db.query(Question).filter(Question.id == question_id).first()

    if not db_question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    db.delete(db_question)
    db.commit()

    return {
        "message": "Question deleted successfully"
    }