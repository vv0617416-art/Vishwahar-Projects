import httpx
from fastapi import APIRouter, Depends, HTTPException

from app.core.config import settings
from app.core.security import require_roles
from app.schemas.matching import MatchResponse

router = APIRouter(prefix="/matching", tags=["Skill Matching"])


def fetch_json(url: str, token: str | None = None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = httpx.get(url, headers=headers, timeout=5.0)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as exc:
        if exc.response.status_code == 404:
            raise HTTPException(status_code=404, detail="Job or profile not found")
        raise HTTPException(status_code=502, detail="A connected service returned an error")
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="A connected service is unavailable")


@router.get("/jobs/{job_id}/me", response_model=MatchResponse)
def match_my_skills(
    job_id: int,
    user=Depends(require_roles("Candidate")),
):
    job = fetch_json(f"{settings.JOB_SERVICE_URL}/jobs/{job_id}")

    profile = fetch_json(
        f"{settings.APPLICATION_SERVICE_URL}/profiles/me",
        user["token"],
    )

    required_skills = job.get("required_skills") or []
    candidate_skills = profile.get("skills") or []

    # Compare case-insensitively while preserving the original skill names.
    candidate_lookup = {skill.strip().casefold() for skill in candidate_skills}
    matching_skills = [
        skill for skill in required_skills
        if skill.strip().casefold() in candidate_lookup
    ]
    missing_skills = [
        skill for skill in required_skills
        if skill.strip().casefold() not in candidate_lookup
    ]

    percentage = (
        round(len(matching_skills) / len(required_skills) * 100, 2)
        if required_skills
        else 0.0
    )

    return {
        "candidate_id": user["id"],
        "job_id": job_id,
        "match_percentage": percentage,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
    }