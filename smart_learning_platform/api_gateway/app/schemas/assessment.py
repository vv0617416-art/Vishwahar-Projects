from pydantic import BaseModel, ConfigDict, Field, model_validator
from datetime import datetime


class QuestionCreate(BaseModel):
    question_text: str
    options: list[str] = Field(min_length=2)
    correct_option: str

    @model_validator(mode="after")
    def validate_correct_option(self):
        if self.correct_option not in self.options:
            raise ValueError(
                "Correct option must be one of the given options"
            )
        return self


class AssessmentCreate(BaseModel):
    course_id: int
    title: str
    description: str | None = None
    start_at: datetime
    end_at: datetime
    questions: list[QuestionCreate] = Field(min_length=1)


class QuestionAdminResponse(BaseModel):
    id: int
    question_text: str
    options: list[str]
    correct_option: str

    model_config = ConfigDict(from_attributes=True)


class AssessmentAdminResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: str | None
    instructor_id: int
    start_at: datetime
    end_at: datetime
    questions: list[QuestionAdminResponse]

    model_config = ConfigDict(from_attributes=True)


class QuestionStudentResponse(BaseModel):
    id: int
    question_text: str
    options: list[str]

    model_config = ConfigDict(from_attributes=True)


class AssessmentStudentResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: str | None
    start_at: datetime
    end_at: datetime
    questions: list[QuestionStudentResponse]

    model_config = ConfigDict(from_attributes=True)


class AnswerSubmit(BaseModel):
    question_id: int
    selected_option: str


class AssessmentSubmit(BaseModel):
    answers: list[AnswerSubmit]


class SubmissionResponse(BaseModel):
    id: int
    assessment_id: int
    student_id: int
    score: int
    total_questions: int
    submitted_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AssessmentSummaryResponse(BaseModel):
    total_assessments: int
    total_submissions: int