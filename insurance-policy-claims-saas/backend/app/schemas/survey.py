from pydantic import BaseModel


class SurveyAssignmentCreate(BaseModel):
    claim_id: int
    surveyor_id: int


class SurveyAssignmentResponse(BaseModel):
    claim_id: int
    surveyor_id: int
    status: str


class SurveyReportCreate(BaseModel):
    claim_id: int
    report_url: str
    recommendation: str


class SurveyReportResponse(BaseModel):
    id: int
    claim_id: int
    surveyor_id: int
    report_url: str
    recommendation: str

    class Config:
        from_attributes = True