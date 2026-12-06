from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import SECRET_KEY, ALGORITHM

from app.models.project import Project
from app.models.project_member import ProjectMember

from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectMemberAdd,
    ProjectMemberResponse
)

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)

security = HTTPBearer()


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

        if not user_id:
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


def get_project_member(project_id: int, user_id: int, db: Session):
    return db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()


@router.post("/", response_model=ProjectResponse, status_code=201)
def create_project(
    request: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    if request.deadline < request.start_date:
        raise HTTPException(
            status_code=400,
            detail="Deadline cannot be before start date"
        )

    if len(request.member_ids) != len(set(request.member_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate project members are not allowed"
        )

    if current_user not in request.member_ids:
        request.member_ids.append(current_user)

    project = Project(
        organization_id=request.organization_id,
        name=request.name,
        description=request.description,
        start_date=request.start_date,
        deadline=request.deadline,
        project_manager_id=request.project_manager_id,
        created_by=current_user,
        status="Active"
    )

    db.add(project)
    db.flush()

    members = set(request.member_ids)
    members.add(request.project_manager_id)

    for user_id in members:
        db.add(
            ProjectMember(
                project_id=project.id,
                user_id=user_id
            )
        )

    db.commit()
    db.refresh(project)

    return project


@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    projects = (
        db.query(Project)
        .join(
            ProjectMember,
            Project.id == ProjectMember.project_id
        )
        .filter(
            Project.organization_id == organization_id,
            ProjectMember.user_id == current_user,
            Project.status != "Archived"
        )
        .all()
    )

    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if not get_project_member(project_id, current_user, db):
        raise HTTPException(
            status_code=403,
            detail="You are not a project member"
        )

    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    request: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user != project.created_by:
        raise HTTPException(
            status_code=403,
            detail="Only the project creator can update this project"
        )

    if project.status == "Archived":
        raise HTTPException(
            status_code=400,
            detail="Archived projects cannot be updated"
        )

    updates = request.model_dump(exclude_unset=True)

    if "status" in updates and updates["status"] not in [
        "Active", "Completed"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid project status"
        )

    new_start = updates.get("start_date", project.start_date)
    new_deadline = updates.get("deadline", project.deadline)

    if new_deadline < new_start:
        raise HTTPException(
            status_code=400,
            detail="Deadline cannot be before start date"
        )

    for key, value in updates.items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)

    return project


@router.post("/{project_id}/members", response_model=ProjectMemberResponse)
def add_project_member(
    project_id: int,
    request: ProjectMemberAdd,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user != project.created_by:
        raise HTTPException(
            status_code=403,
            detail="Only the project creator can assign members"
        )

    if project.status == "Archived":
        raise HTTPException(
            status_code=400,
            detail="Cannot assign members to an archived project"
        )

    existing = get_project_member(
        project_id,
        request.user_id,
        db
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="User is already assigned to this project"
        )

    member = ProjectMember(
        project_id=project_id,
        user_id=request.user_id
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return member


@router.get(
    "/{project_id}/members",
    response_model=list[ProjectMemberResponse]
)
def get_project_members(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if not get_project_member(project_id, current_user, db):
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id
    ).all()


@router.delete("/{project_id}/members/{user_id}")
def remove_project_member(
    project_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user != project.created_by:
        raise HTTPException(
            status_code=403,
            detail="Only the project creator can remove members"
        )

    if user_id == project.project_manager_id:
        raise HTTPException(
            status_code=400,
            detail="Project manager cannot be removed"
        )

    member = get_project_member(project_id, user_id, db)

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Project member not found"
        )

    db.delete(member)
    db.commit()

    return {"message": "Project member removed successfully"}


@router.post("/{project_id}/archive")
def archive_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user != project.created_by:
        raise HTTPException(
            status_code=403,
            detail="Only the project creator can archive this project"
        )

    project.status = "Archived"

    db.commit()

    return {"message": "Project archived successfully"}


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if current_user != project.created_by:
        raise HTTPException(
            status_code=403,
            detail="Only the project creator can delete this project"
        )

    db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id
    ).delete()

    db.delete(project)
    db.commit()

    return {"message": "Project deleted successfully"}