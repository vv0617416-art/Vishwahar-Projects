from pydantic import BaseModel


class AnalyticsResponse(BaseModel):
    total_jobs: int
    open_jobs: int
    total_applications: int
    shortlisted_candidates: int
    interviews_scheduled: int
    selected_candidates: int
    total_recruiters: int