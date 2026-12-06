from pydantic import BaseModel


class MatchResponse(BaseModel):
    candidate_id: int
    job_id: int
    match_percentage: float
    matching_skills: list[str]
    missing_skills: list[str]