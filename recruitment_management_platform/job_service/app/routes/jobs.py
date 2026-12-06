from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.security import require_roles
from app.db.database import get_db
from app.models.job import Job
from app.schemas.job import JobCreate, JobUpdate, JobStatusUpdate, JobResponse

router = APIRouter(prefix="/jobs", tags=["Jobs"])


@router.get("/", response_model=list[JobResponse])
def list_published_jobs(
    search: str | None = None,
    location: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Job).filter(Job.status == "Published")

    if search:
        query = query.filter(
            Job.title.contains(search) |
            Job.department.contains(search)
        )

    if location:
        query = query.filter(Job.location.contains(location))

    return query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=JobResponse, status_code=201)
def create_job(
    job_data: JobCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles("Admin", "Recruiter"))
):
    job = Job(
        **job_data.model_dump(),
        recruiter_id=current_user["id"]
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


@router.get("/manage", response_model=list[JobResponse])
def list_managed_jobs(
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles("Admin", "Recruiter"))
):
    query = db.query(Job)

    if current_user["role"] != "Admin":
        query = query.filter(Job.recruiter_id == current_user["id"])

    return query.order_by(Job.created_at.desc()).all()


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.status == "Published"
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Published job not found")

    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles("Admin", "Recruiter"))
):
    job = db.query(Job).filter(Job.id == job_id).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if current_user["role"] != "Admin" and job.recruiter_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="You cannot manage this job")

    if job.status == "Closed":
        raise HTTPException(status_code=400, detail="Closed jobs cannot be edited")

    for key, value in job_data.model_dump(exclude_unset=True).items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)

    return job


@router.patch("/{job_id}/status", response_model=JobResponse)
def update_job_status(
    job_id: int,
    status_data: JobStatusUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles("Admin", "Recruiter"))
):
    job = db.query(Job).filter(Job.id == job_id).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if current_user["role"] != "Admin" and job.recruiter_id != current_user["id"]:
        raise HTTPException(status_code=403, detail="You cannot manage this job")

    job.status = status_data.status

    db.commit()
    db.refresh(job)

    return job