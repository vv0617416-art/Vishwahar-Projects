
import httpx

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import require_role

from app.models.assessment import Assessment
from app.models.question import Question
from app.models.submission import Submission

from app.schemas.assessment import (
    AssessmentCreate,
    AssessmentAdminResponse,
    AssessmentStudentResponse,
    AssessmentSubmit,
    SubmissionResponse
)


router = APIRouter(
    prefix="/assessments",
    tags=["Assessments"]
)

security = HTTPBearer()


# --------------------------------------------------
# ADMIN - ASSESSMENT SUMMARY
# --------------------------------------------------

@router.get("/summary")
def get_assessment_summary(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin")
    )
):
    total_assessments = db.query(
        Assessment
    ).count()

    total_submissions = db.query(
        Submission
    ).count()

    return {
        "total_assessments": total_assessments,
        "total_submissions": total_submissions
    }


# --------------------------------------------------
# ADMIN / INSTRUCTOR - GET ASSESSMENTS
# --------------------------------------------------

@router.get(
    "/",
    response_model=list[AssessmentAdminResponse]
)
def get_all_assessments(
    db: Session = Depends(get_db),
    current_user: dict = Depends(
        require_role("Admin", "Instructor")
    )
):
    query = db.query(Assessment)

    # Admin can view all assessments
    if current_user["role"] == "Admin":

        assessments = query.order_by(
            Assessment.id.desc()
        ).all()

    # Instructor can view only their own assessments
    elif current_user["role"] == "Instructor":

        assessments = query.filter(
            Assessment.instructor_id == current_user["id"]
        ).order_by(
            Assessment.id.desc()
        ).all()

    else:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return assessments


# --------------------------------------------------
# VERIFY INSTRUCTOR COURSE OWNERSHIP
# --------------------------------------------------

def verify_instructor_course(course_id, token):

    try:
        response = httpx.get(
            f"{settings.COURSE_SERVICE_URL}/courses/{course_id}",
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=5.0
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Course Service is unavailable"
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    if response.status_code == 403:
        raise HTTPException(
            status_code=403,
            detail="You can create assessments only for your own courses"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify course"
        )

    return response.json()


# --------------------------------------------------
# VERIFY STUDENT ENROLLMENT
# --------------------------------------------------

def verify_student_enrollment(course_id, token):

    try:
        response = httpx.get(
            f"{settings.ENROLLMENT_SERVICE_URL}/enrollments/my",
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=5.0
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Enrollment Service is unavailable"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify student enrollment"
        )

    enrollments = response.json()

    enrolled = any(
        enrollment["course_id"] == course_id
        for enrollment in enrollments
    )

    if not enrolled:
        raise HTTPException(
            status_code=403,
            detail="You are not enrolled in this course"
        )


# --------------------------------------------------
# INSTRUCTOR - CREATE ASSESSMENT
# --------------------------------------------------

@router.post(
    "/",
    response_model=AssessmentAdminResponse,
    status_code=201
)
def create_assessment(
    data: AssessmentCreate,

    credentials: HTTPAuthorizationCredentials = Depends(security),

    current_user: dict = Depends(
        require_role("Instructor")
    ),

    db: Session = Depends(get_db)
):

    if data.end_at <= data.start_at:
        raise HTTPException(
            status_code=400,
            detail="End time must be after start time"
        )

    verify_instructor_course(
        data.course_id,
        credentials.credentials
    )

    start_at = data.start_at.replace(tzinfo=None)
    end_at = data.end_at.replace(tzinfo=None)

    new_assessment = Assessment(
        course_id=data.course_id,
        title=data.title,
        description=data.description,
        instructor_id=current_user["id"],
        start_at=start_at,
        end_at=end_at,
        created_at=datetime.now()
    )

    for question_data in data.questions:

        new_question = Question(
            question_text=question_data.question_text,
            options=question_data.options,
            correct_option=question_data.correct_option
        )

        new_assessment.questions.append(new_question)

    db.add(new_assessment)
    db.commit()
    db.refresh(new_assessment)

    return new_assessment


# --------------------------------------------------
# STUDENT - VIEW COURSE ASSESSMENTS
# --------------------------------------------------

@router.get(
    "/course/{course_id}",
    response_model=list[AssessmentStudentResponse]
)
def get_course_assessments(
    course_id: int,

    credentials: HTTPAuthorizationCredentials = Depends(security),

    current_user: dict = Depends(
        require_role("Student")
    ),

    db: Session = Depends(get_db)
):

    verify_student_enrollment(
        course_id,
        credentials.credentials
    )

    assessments = db.query(
        Assessment
    ).filter(
        Assessment.course_id == course_id
    ).order_by(
        Assessment.id.desc()
    ).all()

    return assessments


# --------------------------------------------------
# STUDENT - SUBMIT ASSESSMENT
# --------------------------------------------------

@router.post(
    "/{assessment_id}/submit",
    response_model=SubmissionResponse,
    status_code=201
)
def submit_assessment(
    assessment_id: int,

    data: AssessmentSubmit,

    credentials: HTTPAuthorizationCredentials = Depends(security),

    current_user: dict = Depends(
        require_role("Student")
    ),

    db: Session = Depends(get_db)
):

    assessment = db.query(
        Assessment
    ).filter(
        Assessment.id == assessment_id
    ).first()

    if not assessment:
        raise HTTPException(
            status_code=404,
            detail="Assessment not found"
        )

    verify_student_enrollment(
        assessment.course_id,
        credentials.credentials
    )

    now = datetime.now()

    if now < assessment.start_at:
        raise HTTPException(
            status_code=400,
            detail="Assessment has not started yet"
        )

    if now > assessment.end_at:
        raise HTTPException(
            status_code=400,
            detail="Assessment deadline has passed"
        )

    existing = db.query(
        Submission
    ).filter(
        Submission.assessment_id == assessment_id,
        Submission.student_id == current_user["id"]
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Assessment already submitted"
        )

    question_map = {
        question.id: question
        for question in assessment.questions
    }

    submitted_answers = {}

    for answer in data.answers:

        if answer.question_id not in question_map:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid question ID: {answer.question_id}"
            )

        if answer.question_id in submitted_answers:
            raise HTTPException(
                status_code=400,
                detail="Duplicate question answers are not allowed"
            )

        if answer.selected_option not in question_map[answer.question_id].options:
            raise HTTPException(
                status_code=400,
                detail="Invalid answer option"
            )

        submitted_answers[answer.question_id] = answer.selected_option

    score = 0

    for question_id, selected_option in submitted_answers.items():

        question = question_map[question_id]

        if selected_option == question.correct_option:
            score += 1

    total_questions = len(assessment.questions)

    new_submission = Submission(
        assessment_id=assessment_id,
        student_id=current_user["id"],
        answers=submitted_answers,
        score=score,
        total_questions=total_questions,
        submitted_at=now
    )

    db.add(new_submission)

    try:
        db.commit()
        db.refresh(new_submission)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Assessment already submitted"
        )

    return new_submission
