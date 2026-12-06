from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import SessionLocal
from app.models.project import Project
from app.models.project_attachment import ProjectAttachment
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.core.security import get_current_user
from app.utils.cloudinary import upload_file


router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# =========================================================
# Create Project
# =========================================================

@router.post("/")
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can create projects"
        )

    new_project = Project(
        client_id=current_user["user_id"],
        title=project.title,
        description=project.description,
        budget_min=project.budget_min,
        budget_max=project.budget_max,
        deadline=project.deadline,
        status="Draft"
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return {
        "message": "Project created successfully",
        "project_id": new_project.id,
        "status": new_project.status
    }


# =========================================================
# Get All Projects
# =========================================================

@router.get("/")
def get_projects(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    projects = db.query(Project).all()

    return projects


# =========================================================
# Get Single Project
# =========================================================

@router.get("/{project_id}")
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


# =========================================================
# Update Project
# =========================================================

@router.put("/{project_id}")
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can update"
        )

    # Don't allow editing completed/closed projects
    if project.status in ["Completed", "Closed"]:
        raise HTTPException(
            status_code=400,
            detail="Completed or Closed projects cannot be updated"
        )

    project.title = project_data.title
    project.description = project_data.description
    project.budget_min = project_data.budget_min
    project.budget_max = project_data.budget_max
    project.deadline = project_data.deadline

    db.commit()

    return {
        "message": "Project updated successfully",
        "project_id": project.id
    }


# =========================================================
# Open Project for Bidding
# =========================================================

@router.put("/{project_id}/open")
def open_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can open projects"
        )

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can open project"
        )

    if project.status != "Draft":
        raise HTTPException(
            status_code=400,
            detail="Only Draft projects can be opened"
        )

    project.status = "Open"

    db.commit()
    db.refresh(project)

    return {
        "message": "Project opened for bidding successfully",
        "project_id": project.id,
        "status": project.status
    }


# =========================================================
# Close Project
# =========================================================

@router.put("/{project_id}/close")
def close_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can close"
        )

    if project.status == "Completed":
        raise HTTPException(
            status_code=400,
            detail="Completed project cannot be closed"
        )

    project.status = "Closed"

    db.commit()

    return {
        "message": "Project closed successfully",
        "project_id": project.id,
        "status": project.status
    }


# =========================================================
# Upload Project Attachment
# =========================================================

@router.post("/{project_id}/attachment")
def upload_project_attachment(
    project_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can upload project attachments"
        )

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if project.client_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Only project owner can upload attachment"
        )

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="File name is required"
        )

    if project.status in ["Completed", "Closed"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot upload attachment to Completed or Closed project"
        )

    file_url = upload_file(file)

    attachment = ProjectAttachment(
        project_id=project_id,
        file_url=file_url,
        file_name=file.filename,
        uploaded_at=datetime.utcnow().isoformat()
    )

    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    return {
        "message": "Project attachment uploaded successfully",
        "attachment_id": attachment.id,
        "file_name": attachment.file_name,
        "file_url": attachment.file_url
    }