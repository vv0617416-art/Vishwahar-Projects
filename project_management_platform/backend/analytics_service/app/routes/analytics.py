
import httpx

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.core.config import SECRET_KEY, ALGORITHM
from app.core.database import get_db
from app.models.analytics_report import AnalyticsReport
from app.schemas.analytics import (
    AnalyticsReportCreate,
    AnalyticsReportResponse
)


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)

security = HTTPBearer()

AUTH_SERVICE_URL = "http://127.0.0.1:8001"
PROJECT_SERVICE_URL = "http://127.0.0.1:8002"
TASK_SERVICE_URL = "http://127.0.0.1:8003"


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        return int(user_id)

    except (JWTError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


@router.get("/overview")
def get_analytics_overview(
    organization_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: int = Depends(get_current_user)
):
    headers = {
        "Authorization": f"Bearer {credentials.credentials}"
    }

    try:
        # Get Projects
        project_response = httpx.get(
            f"{PROJECT_SERVICE_URL}/projects/",
            params={"organization_id": organization_id},
            headers=headers,
            timeout=10
        )

        project_response.raise_for_status()
        projects = project_response.json()

        # Get Tasks
        all_tasks = []

        for project in projects:
            task_response = httpx.get(
                f"{TASK_SERVICE_URL}/tasks/",
                params={"project_id": project["id"]},
                headers=headers,
                timeout=10
            )

            task_response.raise_for_status()
            tasks = task_response.json()

            all_tasks.extend(tasks)

        # Get Team Members
        member_response = httpx.get(
            f"{AUTH_SERVICE_URL}/organizations/{organization_id}/members",
            headers=headers,
            timeout=10
        )

        member_response.raise_for_status()
        members = member_response.json()

        # Calculate Analytics
        total_projects = len(projects)
        total_tasks = len(all_tasks)
        team_members = len(members)

        completed_tasks = sum(
            1 for task in all_tasks
            if task["status"] == "Completed"
        )

        todo_tasks = sum(
            1 for task in all_tasks
            if task["status"] == "Todo"
        )

        in_progress_tasks = sum(
            1 for task in all_tasks
            if task["status"] == "In Progress"
        )

        blocked_tasks = sum(
            1 for task in all_tasks
            if task["status"] == "Blocked"
        )

        high_priority_tasks = sum(
            1 for task in all_tasks
            if task["priority"] == "High"
        )

        completion_percentage = (
            round((completed_tasks / total_tasks) * 100, 2)
            if total_tasks > 0 else 0
        )

        return {
            "organization_id": organization_id,
            "total_projects": total_projects,
            "total_tasks": total_tasks,
            "completed_tasks": completed_tasks,
            "todo_tasks": todo_tasks,
            "in_progress_tasks": in_progress_tasks,
            "blocked_tasks": blocked_tasks,
            "high_priority_tasks": high_priority_tasks,
            "team_members": team_members,
            "completion_percentage": completion_percentage
        }

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=error.response.status_code,
            detail="Unable to retrieve data from Auth, Project or Task Service"
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Auth Service, Project Service or Task Service is unavailable"
        )


@router.post(
    "/reports",
    response_model=AnalyticsReportResponse,
    status_code=201
)
def create_analytics_report(
    report_data: AnalyticsReportCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    report = AnalyticsReport(
        organization_id=report_data.organization_id,
        project_id=report_data.project_id,
        report_type=report_data.report_type,
        report_data=report_data.report_data,
        generated_by=current_user
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return report


@router.get(
    "/reports",
    response_model=list[AnalyticsReportResponse]
)
def get_analytics_reports(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    return (
        db.query(AnalyticsReport)
        .filter(
            AnalyticsReport.organization_id == organization_id
        )
        .order_by(AnalyticsReport.created_at.desc())
        .all()
    )
