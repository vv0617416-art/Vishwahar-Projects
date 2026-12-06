from pydantic import BaseModel
from typing import Optional
from datetime import datetime



class AssignmentSubmissionCreate(BaseModel):
    assignment_id: int
    submission_text: str
    file_url: Optional[str] = None
    original_file_name: Optional[str] = None



class AssignmentSubmissionUpdate(BaseModel):
    submission_text: Optional[str] = None
    file_url: Optional[str] = None
    original_file_name: Optional[str] = None



class AssignmentGradeUpdate(BaseModel):
    grade: int



class AssignmentFileUploadResponse(BaseModel):
    message: str
    file_url: str
    original_file_name: str



class AssignmentSubmissionResponse(BaseModel):
    id: int
    assignment_id: int
    student_id: int

    student_name: Optional[str] = None
    assignment_title: Optional[str] = None
    status: Optional[str] = "Submitted"

    submission_text: str
    file_url: Optional[str] = None
    original_file_name: Optional[str] = None

    grade: Optional[int] = None
    submitted_at: datetime

    class Config:
        from_attributes = True