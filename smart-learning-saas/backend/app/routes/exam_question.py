from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.exam_question import ExamQuestion
from app.schemas.exam_question import (
    ExamQuestionCreate,
    ExamQuestionUpdate,
    ExamQuestionResponse,
)
from app.core.permissions import require_role

router = APIRouter(
    prefix="/exam-questions",
    tags=["Exam Questions"],
)


@router.get("/", response_model=list[ExamQuestionResponse])
def get_exam_questions(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor", "student"]))
):
    return db.query(ExamQuestion).all()


@router.post("/", response_model=ExamQuestionResponse)
def create_exam_question(
    question: ExamQuestionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    new_question = ExamQuestion(**question.model_dump())

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question


@router.get("/{question_id}", response_model=ExamQuestionResponse)
def get_exam_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor", "student"]))
):
    question = (
        db.query(ExamQuestion)
        .filter(ExamQuestion.id == question_id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return question


@router.put("/{question_id}", response_model=ExamQuestionResponse)
def update_exam_question(
    question_id: int,
    data: ExamQuestionUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    question = (
        db.query(ExamQuestion)
        .filter(ExamQuestion.id == question_id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(question, key, value)

    db.commit()
    db.refresh(question)

    return question


@router.delete("/{question_id}")
def delete_exam_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin"]))
):
    question = (
        db.query(ExamQuestion)
        .filter(ExamQuestion.id == question_id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    db.delete(question)
    db.commit()

    return {
        "message": "Question deleted successfully"
    }