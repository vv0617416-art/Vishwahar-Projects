from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.announcement import Announcement
from app.models.organization import Organization
from app.models.user import User

from app.schemas.announcement import (
    AnnouncementCreate,
    AnnouncementUpdate,
    AnnouncementResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role

router = APIRouter(
    prefix="/announcements",
    tags=["Announcements"],
)


@router.post("/", response_model=AnnouncementResponse)
def create_announcement(
    announcement: AnnouncementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    organization = db.query(Organization).filter(
        Organization.id == announcement.organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    db_announcement = Announcement(
        organization_id=announcement.organization_id,
        title=announcement.title,
        message=announcement.message,
        created_by=current_user.id
    )

    db.add(db_announcement)
    db.commit()
    db.refresh(db_announcement)

    return db_announcement


@router.get("/", response_model=list[AnnouncementResponse])
def get_announcements(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin", "instructor", "student"])

    return db.query(Announcement).all()


@router.get("/{announcement_id}", response_model=AnnouncementResponse)
def get_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin", "instructor", "student"])

    announcement = db.query(Announcement).filter(
        Announcement.id == announcement_id
    ).first()

    if not announcement:
        raise HTTPException(
            status_code=404,
            detail="Announcement not found"
        )

    return announcement


@router.put("/{announcement_id}", response_model=AnnouncementResponse)
def update_announcement(
    announcement_id: int,
    announcement: AnnouncementUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    db_announcement = db.query(Announcement).filter(
        Announcement.id == announcement_id
    ).first()

    if not db_announcement:
        raise HTTPException(
            status_code=404,
            detail="Announcement not found"
        )

    db_announcement.title = announcement.title
    db_announcement.message = announcement.message

    db.commit()
    db.refresh(db_announcement)

    return db_announcement


@router.delete("/{announcement_id}")
def delete_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin"])

    announcement = db.query(Announcement).filter(
        Announcement.id == announcement_id
    ).first()

    if not announcement:
        raise HTTPException(
            status_code=404,
            detail="Announcement not found"
        )

    db.delete(announcement)
    db.commit()

    return {
        "message": "Announcement deleted successfully"
    }


@router.get(
    "/organization/{organization_id}",
    response_model=list[AnnouncementResponse]
)
def get_organization_announcements(
    organization_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_role(current_user, ["admin", "instructor", "student"])

    organization = db.query(Organization).filter(
        Organization.id == organization_id
    ).first()

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found"
        )

    announcements = (
        db.query(Announcement)
        .filter(
            Announcement.organization_id == organization_id
        )
        .order_by(
            Announcement.created_at.desc()
        )
        .all()
    )

    return announcements


@router.get("/my", response_model=list[AnnouncementResponse])
def get_my_announcements(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_role(current_user, ["admin", "instructor", "student"])

    announcements = (
        db.query(Announcement)
        .filter(
            Announcement.organization_id == current_user.organization_id
        )
        .order_by(
            Announcement.created_at.desc()
        )
        .all()
    )

    return announcements