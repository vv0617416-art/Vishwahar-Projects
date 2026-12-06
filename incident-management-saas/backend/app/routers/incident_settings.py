
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.incident import Incident
from app.models.incident_setting import IncidentSetting

router = APIRouter(
    prefix="/incident-settings",
    tags=["Incident Settings"],
)

DEFAULT_CATEGORIES = [
    "APPLICATION",
    "NETWORK",
    "DATABASE",
    "SECURITY",
    "HARDWARE",
]

DEFAULT_PRIORITIES = [
    "Critical",
    "High",
    "Medium",
    "Low",
]

ALL_ROLES = ("admin", "manager", "support_agent", "reporter")


class SettingCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class SettingUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    is_active: bool | None = None


def seed_defaults(
    db: Session,
    setting_type: str,
    defaults: list[str],
) -> None:
    existing = {
        item.name
        for item in (
            db.query(IncidentSetting)
            .filter(IncidentSetting.setting_type == setting_type)
            .all()
        )
    }

    for name in defaults:
        if name not in existing:
            db.add(
                IncidentSetting(
                    setting_type=setting_type,
                    name=name,
                    is_active=True,
                )
            )

    db.commit()


def list_settings(db: Session, setting_type: str) -> list[str]:
    defaults = (
        DEFAULT_CATEGORIES
        if setting_type == "category"
        else DEFAULT_PRIORITIES
    )

    seed_defaults(db, setting_type, defaults)

    settings = (
        db.query(IncidentSetting)
        .filter(
            IncidentSetting.setting_type == setting_type,
            IncidentSetting.is_active.is_(True),
        )
        .order_by(IncidentSetting.id)
        .all()
    )

    return [item.name for item in settings]


def create_setting(
    db: Session,
    setting_type: str,
    raw_name: str,
) -> IncidentSetting:
    name = (
        raw_name.strip().upper()
        if setting_type == "category"
        else raw_name.strip().title()
    )

    if len(name) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Setting name must contain at least 2 characters",
        )

    existing = (
        db.query(IncidentSetting)
        .filter(
            IncidentSetting.setting_type == setting_type,
            IncidentSetting.name == name,
        )
        .first()
    )

    if existing:
        if not existing.is_active:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "This setting already exists but is inactive. "
                    "Reactivate it using PATCH instead."
                ),
            )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"{setting_type.title()} already exists",
        )

    setting = IncidentSetting(
        setting_type=setting_type,
        name=name,
        is_active=True,
    )

    db.add(setting)
    db.commit()
    db.refresh(setting)

    return setting


def update_setting(
    db: Session,
    setting_type: str,
    setting_id: int,
    payload: SettingUpdate,
) -> IncidentSetting:
    setting = (
        db.query(IncidentSetting)
        .filter(
            IncidentSetting.id == setting_id,
            IncidentSetting.setting_type == setting_type,
        )
        .first()
    )

    if setting is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{setting_type.title()} setting not found",
        )

    if payload.name is not None:
        name = (
            payload.name.strip().upper()
            if setting_type == "category"
            else payload.name.strip().title()
        )

        if len(name) < 2:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Setting name must contain at least 2 characters",
            )

        duplicate = (
            db.query(IncidentSetting)
            .filter(
                IncidentSetting.setting_type == setting_type,
                IncidentSetting.name == name,
                IncidentSetting.id != setting.id,
            )
            .first()
        )

        if duplicate:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"{setting_type.title()} name already exists",
            )

        # Update existing incidents if the setting is renamed.
        if setting_type == "category":
            db.query(Incident).filter(
                Incident.category == setting.name
            ).update(
                {Incident.category: name},
                synchronize_session=False,
            )
        else:
            db.query(Incident).filter(
                Incident.priority == setting.name
            ).update(
                {Incident.priority: name},
                synchronize_session=False,
            )

        setting.name = name

    if payload.is_active is not None:
        # Do not deactivate a setting used by existing incidents.
        if payload.is_active is False:
            if setting_type == "category":
                used = (
                    db.query(Incident.id)
                    .filter(Incident.category == setting.name)
                    .first()
                )
            else:
                used = (
                    db.query(Incident.id)
                    .filter(Incident.priority == setting.name)
                    .first()
                )

            if used:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=(
                        "Cannot deactivate a setting used by incidents. "
                        "Existing incidents must retain valid settings."
                    ),
                )

        setting.is_active = payload.is_active

    db.commit()
    db.refresh(setting)

    return setting


# All authenticated roles can VIEW categories.
@router.get("/categories")
def get_categories(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(*ALL_ROLES)),
):
    return {"categories": list_settings(db, "category")}


# Only Admin can CREATE categories.
@router.post(
    "/categories",
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    payload: SettingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    setting = create_setting(db, "category", payload.name)

    return {
        "message": "Category created successfully",
        "id": setting.id,
        "category": setting.name,
        "is_active": setting.is_active,
    }


# Only Admin can UPDATE categories.
@router.patch("/categories/{setting_id}")
def update_category(
    setting_id: int,
    payload: SettingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    setting = update_setting(db, "category", setting_id, payload)

    return {
        "message": "Category updated successfully",
        "id": setting.id,
        "category": setting.name,
        "is_active": setting.is_active,
    }


# All authenticated roles can VIEW priorities.
@router.get("/priorities")
def get_priorities(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(*ALL_ROLES)),
):
    return {"priorities": list_settings(db, "priority")}


# Only Admin can CREATE priorities.
@router.post(
    "/priorities",
    status_code=status.HTTP_201_CREATED,
)
def create_priority(
    payload: SettingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    setting = create_setting(db, "priority", payload.name)

    return {
        "message": "Priority created successfully",
        "id": setting.id,
        "priority": setting.name,
        "is_active": setting.is_active,
    }


# Only Admin can UPDATE priorities.
@router.patch("/priorities/{setting_id}")
def update_priority(
    setting_id: int,
    payload: SettingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    setting = update_setting(db, "priority", setting_id, payload)

    return {
        "message": "Priority updated successfully",
        "id": setting.id,
        "priority": setting.name,
        "is_active": setting.is_active,
    }
