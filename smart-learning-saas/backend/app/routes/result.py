from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.result import Result
from app.schemas.result import ResultCreate, ResultResponse
from app.core.permissions import require_role

router = APIRouter(
    prefix="/results",
    tags=["Results"],
)


@router.post("/publish", response_model=ResultResponse)
def publish_result(
    data: ResultCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    total = (
        data.quiz_score
        + data.exam_score
        + data.assignment_score
    )

    percentage = total / 3

    if percentage >= 90:
        grade = "A+"
    elif percentage >= 80:
        grade = "A"
    elif percentage >= 70:
        grade = "B"
    elif percentage >= 60:
        grade = "C"
    else:
        grade = "F"

    result = Result(
        student_id=data.student_id,
        course_id=data.course_id,
        quiz_score=data.quiz_score,
        exam_score=data.exam_score,
        assignment_score=data.assignment_score,
        total_score=total,
        grade=grade,
        status="Published",
        published=True,
        published_at=datetime.utcnow(),
    )

    db.add(result)
    db.commit()
    db.refresh(result)

    return result


@router.get("/", response_model=list[ResultResponse])
def get_results(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor"]))
):
    return db.query(Result).all()


@router.get(
    "/student/{student_id}",
    response_model=list[ResultResponse],
)
def get_student_results(
    student_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["admin", "instructor", "student"]))
):
    return (
        db.query(Result)
        .filter(Result.student_id == student_id)
        .all()
    )