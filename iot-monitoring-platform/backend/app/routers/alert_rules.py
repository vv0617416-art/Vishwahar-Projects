
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_admin, get_current_user
from app.models.alert_rule import AlertRule
from app.models.device import Device
from app.models.organization import Organization
from app.schemas.alert_rule import (
    AlertRuleCreate,
    AlertRuleUpdate,
    AlertRuleResponse,
)


router = APIRouter(
    prefix="/alert-rules",
    tags=["Alert Rules"],
)


@router.post(
    "/",
    response_model=AlertRuleResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_alert_rule(
    rule_data: AlertRuleCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    organization = (
        db.query(Organization)
        .filter(
            Organization.id == rule_data.organization_id,
            Organization.is_active.is_(True),
        )
        .first()
    )

    if organization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active organization not found",
        )

    if rule_data.device_id is not None:
        device = (
            db.query(Device)
            .join(Device.site)
            .filter(
                Device.id == rule_data.device_id,
                Device.is_active.is_(True),
                Device.site.has(
                    organization_id=rule_data.organization_id
                ),
            )
            .first()
        )

        if device is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active device not found in this organization",
            )

    rule = AlertRule(**rule_data.model_dump())
    db.add(rule)
    db.commit()
    db.refresh(rule)

    return rule


@router.get("/", response_model=list[AlertRuleResponse])
def list_alert_rules(
    organization_id: int | None = Query(default=None, gt=0),
    device_id: int | None = Query(default=None, gt=0),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    query = db.query(AlertRule)

    if organization_id is not None:
        query = query.filter(
            AlertRule.organization_id == organization_id
        )

    if device_id is not None:
        query = query.filter(AlertRule.device_id == device_id)

    return (
        query.order_by(AlertRule.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/{rule_id}", response_model=AlertRuleResponse)
def get_alert_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    rule = db.query(AlertRule).filter(AlertRule.id == rule_id).first()

    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert rule not found",
        )

    return rule


@router.patch("/{rule_id}", response_model=AlertRuleResponse)
def update_alert_rule(
    rule_id: int,
    rule_data: AlertRuleUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    rule = db.query(AlertRule).filter(AlertRule.id == rule_id).first()

    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert rule not found",
        )

    updates = rule_data.model_dump(exclude_unset=True)

    new_device_id = updates.get("device_id", rule.device_id)
    if new_device_id is not None:
        device = (
            db.query(Device)
            .filter(
                Device.id == new_device_id,
                Device.is_active.is_(True),
                Device.site.has(
                    organization_id=rule.organization_id
                ),
            )
            .first()
        )

        if device is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active device not found in this organization",
            )

    for field, value in updates.items():
        setattr(rule, field, value)

    db.commit()
    db.refresh(rule)

    return rule


@router.delete("/{rule_id}")
def deactivate_alert_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    rule = db.query(AlertRule).filter(AlertRule.id == rule_id).first()

    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert rule not found",
        )

    rule.is_active = False
    db.commit()

    return {"message": "Alert rule deactivated successfully"}
