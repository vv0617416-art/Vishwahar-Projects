from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    BackgroundTasks,
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.assignment import Assignment
from app.models.assignment_submission import AssignmentSubmission
from app.models.user import User

from app.schemas.assignment_submission import (
    AssignmentSubmissionCreate,
    AssignmentSubmissionUpdate,
    AssignmentSubmissionResponse,
    AssignmentGradeUpdate,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role

import cloudinary.uploader

from app.core.email import send_email

router = APIRouter(
    prefix="/assignment-submissions",
    tags=["Assignment Submissions"],
)


@router.post("/", response_model=AssignmentSubmissionResponse)
def create_assignment_submission(
    submission: AssignmentSubmissionCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    assignment = db.query(Assignment).filter(
        Assignment.id == submission.assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    student = db.query(User).filter(
        User.id == current_user.id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    db_submission = AssignmentSubmission(
        assignment_id=submission.assignment_id,
        student_id=current_user.id,
        submission_text=submission.submission_text,
        file_url=submission.file_url,
        original_file_name=submission.original_file_name,
    )

    db.add(db_submission)
    db.commit()
    db.refresh(db_submission)

    background_tasks.add_task(
        send_email,
        recipients=[current_user.email],
        subject="Assignment Submitted Successfully",
        body=f"""
        <h2>Hello {current_user.full_name},</h2>

        <p>Your assignment has been submitted successfully.</p>

        <p><b>Assignment ID:</b> {assignment.id}</p>

        <p>We have received your submission.</p>

        <br>

        <p>Thank you,</p>
        <p>Smart Learning SaaS Team</p>
        """
    )

    return db_submission


@router.get("/")
def get_assignment_submissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    submissions = db.query(AssignmentSubmission).all()

    result = []

    for submission in submissions:
        student = (
            db.query(User)
            .filter(User.id == submission.student_id)
            .first()
        )

        assignment = (
            db.query(Assignment)
            .filter(Assignment.id == submission.assignment_id)
            .first()
        )

        result.append({
            "id": submission.id,
            "assignment_id": submission.assignment_id,
            "student_id": submission.student_id,
            "student_name": student.full_name if student else "-",
            "assignment_title": assignment.title if assignment else "-",
            "submission_text": submission.submission_text,
            "file_url": submission.file_url,
            "original_file_name": submission.original_file_name,
            "grade": submission.grade,
            "submitted_at": submission.submitted_at,
            "status": "Graded" if submission.grade is not None else "Submitted",
        })

    return result


@router.get("/{submission_id}", response_model=AssignmentSubmissionResponse)
def get_assignment_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Assignment submission not found"
        )

    return submission


@router.put("/{submission_id}", response_model=AssignmentSubmissionResponse)
def update_assignment_submission(
    submission_id: int,
    updated_submission: AssignmentSubmissionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Assignment submission not found"
        )

    if updated_submission.submission_text is not None:
        submission.submission_text = updated_submission.submission_text

    if updated_submission.file_url is not None:
        submission.file_url = updated_submission.file_url

    if updated_submission.original_file_name is not None:
        submission.original_file_name = updated_submission.original_file_name

    db.commit()
    db.refresh(submission)

    return submission


@router.delete("/{submission_id}")
def delete_assignment_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Assignment submission not found"
        )

    db.delete(submission)
    db.commit()

    return {
        "message": "Assignment submission deleted successfully"
    }


@router.put("/{submission_id}/grade", response_model=AssignmentSubmissionResponse)
def grade_assignment(
    submission_id: int,
    grade_data: AssignmentGradeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin", "instructor"])),
):
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(
            status_code=404,
            detail="Assignment submission not found"
        )

    submission.grade = grade_data.grade

    db.commit()
    db.refresh(submission)

    return submission



@router.post("/upload-file")
def upload_assignment_file(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(["student"])),
):
    try:
        result = cloudinary.uploader.upload(
            file.file,
            folder="assignment_uploads",
            resource_type="auto"
        )

        return {
            "message": "Assignment uploaded successfully",
            "file_url": result["secure_url"],
            "original_file_name": file.filename
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )