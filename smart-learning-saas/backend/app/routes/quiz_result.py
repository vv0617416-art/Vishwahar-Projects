from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.quiz_attempt import QuizAttempt
from app.models.quiz import Quiz
from app.models.user import User
from app.models.lesson import Lesson
from app.models.course import Course

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/quiz-results",
    tags=["Quiz Results"],
)



@router.get("/")
def get_all_quiz_results(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(["admin", "instructor"])
    ),
):
    attempts = db.query(QuizAttempt).all()

    results = []

    for attempt in attempts:

        student = db.query(User).filter(
            User.id == attempt.student_id
        ).first()

        quiz = db.query(Quiz).filter(
            Quiz.id == attempt.quiz_id
        ).first()

        lesson = None
        course = None

        if quiz:
            lesson = db.query(Lesson).filter(
                Lesson.id == quiz.lesson_id
            ).first()

        if lesson:
            course = db.query(Course).filter(
                Course.id == lesson.course_id
            ).first()

        percentage = 0

        if attempt.total_questions > 0:
            percentage = round(
                (attempt.score / attempt.total_questions) * 100,
                2
            )

        results.append(
            {
                "id": attempt.id,
                "student_name": student.full_name if student else "",
                "quiz_title": quiz.title if quiz else "",
                "course_title": course.title if course else "",
                "score": attempt.score,
                "total_questions": attempt.total_questions,
                "percentage": percentage,
                "status": "Pass" if percentage >= 50 else "Fail",
                "submitted_at": attempt.created_at,
            }
        )

    return results



@router.get("/{attempt_id}")
def get_quiz_result(
    attempt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(["admin", "instructor", "student"])
    ),
):
    attempt = db.query(QuizAttempt).filter(
        QuizAttempt.id == attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Quiz attempt not found"
        )

    student = db.query(User).filter(
        User.id == attempt.student_id
    ).first()

    quiz = db.query(Quiz).filter(
        Quiz.id == attempt.quiz_id
    ).first()

    lesson = None
    course = None

    if quiz:
        lesson = db.query(Lesson).filter(
            Lesson.id == quiz.lesson_id
        ).first()

    if lesson:
        course = db.query(Course).filter(
            Course.id == lesson.course_id
        ).first()

    percentage = 0

    if attempt.total_questions > 0:
        percentage = round(
            (attempt.score / attempt.total_questions) * 100,
            2
        )

    return {
        "attempt_id": attempt.id,
        "student_name": student.full_name if student else "",
        "quiz_title": quiz.title if quiz else "",
        "course_title": course.title if course else "",
        "score": attempt.score,
        "total_questions": attempt.total_questions,
        "percentage": percentage,
        "status": "Pass" if percentage >= 50 else "Fail",
        "submitted_at": attempt.created_at,
    }