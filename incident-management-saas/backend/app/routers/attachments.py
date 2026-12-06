from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.incident import Incident
from app.models.incident_attachment import IncidentAttachment
from app.models.user import User
from app.schemas.attachment import AttachmentResponse
from app.services.attachment_service import upload_incident_attachment

router = APIRouter(
    prefix="/incidents",
    tags=["Incident Attachments"],
)


@router.post(
    "/{incident_id}/attachments",
    response_model=AttachmentResponse,
    status_code=201,
)
async def upload_attachment(
    incident_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Reporter can upload only to their own incident.
    if (
        current_user.role == "reporter"
        and incident.reporter_id != current_user.id
    ):
        raise HTTPException(status_code=403, detail="Access denied")

    # Support agents can upload only to incidents assigned to them
    # or to their team.
    if current_user.role == "support_agent":
        assigned_to_agent = incident.assigned_agent_id == current_user.id
        assigned_to_team = (
            current_user.team_id is not None
            and incident.assigned_team_id == current_user.team_id
        )

        if not assigned_to_agent and not assigned_to_team:
            raise HTTPException(status_code=403, detail="Access denied")

    if current_user.role not in {
        "admin", "manager", "reporter", "support_agent"
    }:
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        uploaded = await upload_incident_attachment(file)

        attachment = IncidentAttachment(
            incident_id=incident.id,
            uploaded_by_id=current_user.id,
            file_name=uploaded["file_name"],
            file_url=uploaded["file_url"],
            content_type=uploaded["content_type"],
            file_size=uploaded["file_size"],
        )

        db.add(attachment)
        db.commit()
        db.refresh(attachment)

        return attachment

    except Exception:
        db.rollback()
        raise

    finally:
        await file.close()


@router.get(
    "/{incident_id}/attachments",
    response_model=list[AttachmentResponse],
)
def list_attachments(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    if current_user.role == "reporter":
        if incident.reporter_id != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")

    elif current_user.role == "support_agent":
        assigned_to_agent = incident.assigned_agent_id == current_user.id
        assigned_to_team = (
            current_user.team_id is not None
            and incident.assigned_team_id == current_user.team_id
        )

        if not assigned_to_agent and not assigned_to_team:
            raise HTTPException(status_code=403, detail="Access denied")

    elif current_user.role not in {"admin", "manager"}:
        raise HTTPException(status_code=403, detail="Access denied")

    return (
        db.query(IncidentAttachment)
        .filter(IncidentAttachment.incident_id == incident_id)
        .order_by(IncidentAttachment.created_at.desc())
        .all()
    )