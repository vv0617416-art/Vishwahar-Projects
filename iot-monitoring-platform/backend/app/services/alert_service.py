
from datetime import datetime, timezone
import logging

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.alert_rule import AlertRule
from app.models.sensor_reading import SensorReading
from app.models.user import User
from app.services.notification_service import (
    create_notification,
    send_alert_email,
)

logger = logging.getLogger(__name__)


def evaluate_reading(
    db: Session,
    reading: SensorReading,
) -> list[Alert]:
    device = reading.device

    if device is None or device.site is None:
        return []

    organization_id = device.site.organization_id

    rules = (
        db.query(AlertRule)
        .filter(
            AlertRule.organization_id == organization_id,
            AlertRule.is_active.is_(True),
            (
                (AlertRule.device_id == device.id)
                | (AlertRule.device_id.is_(None))
            ),
        )
        .all()
    )

    created_alerts: list[Alert] = []

    sensor_values = {
        "TEMPERATURE": reading.temperature,
        "HUMIDITY": reading.humidity,
        "VIBRATION": reading.vibration,
        "BATTERY": reading.battery_level,
    }

    for rule in rules:
        value = sensor_values.get(rule.sensor_type)

        if value is None or rule.threshold_value is None:
            continue

        threshold = float(rule.threshold_value)
        actual_value = float(value)

        if rule.condition == "GREATER_THAN":
            triggered = actual_value > threshold
        elif rule.condition == "LESS_THAN":
            triggered = actual_value < threshold
        elif rule.condition == "EQUAL_TO":
            triggered = actual_value == threshold
        else:
            continue

        if not triggered:
            continue

        existing_alert = (
            db.query(Alert)
            .filter(
                Alert.rule_id == rule.id,
                Alert.device_id == device.id,
                Alert.status.in_(["OPEN", "ACKNOWLEDGED"]),
            )
            .first()
        )

        # Avoid duplicate active alerts for the same rule and device.
        if existing_alert:
            continue

        alert = Alert(
            organization_id=rule.organization_id,
            device_id=device.id,
            rule_id=rule.id,
            reading_id=reading.id,
            title=rule.name,
            message=(
                f"{rule.sensor_type} value {actual_value} "
                f"triggered rule '{rule.name}'. "
                f"Threshold: {rule.condition} {threshold}."
            ),
            severity=rule.severity,
            status="OPEN",
            triggering_value=actual_value,
            threshold_value=threshold,
            triggered_at=datetime.now(timezone.utc),
        )

        db.add(alert)
        db.flush()

        create_notification(
            db=db,
            organization_id=rule.organization_id,
            title=f"{rule.severity} Alert: {rule.name}",
            message=alert.message,
            notification_type="ALERT",
        )

        created_alerts.append(alert)

    if not created_alerts:
        return []

    # Save alerts and in-app notifications before sending emails.
    db.commit()

    for alert in created_alerts:
        db.refresh(alert)

    # Send emails only to active Admin and Operator users
    # belonging to the affected organizations.
    try:
        affected_organization_ids = {
            alert.organization_id for alert in created_alerts
        }

        recipients = (
            db.query(User)
            .filter(
                User.organization_id.in_(affected_organization_ids),
                User.is_active.is_(True),
                func.lower(User.role).in_(["admin", "operator"]),
            )
            .all()
        )

        for alert in created_alerts:
            sent_emails: set[str] = set()

            for user in recipients:
                if user.organization_id != alert.organization_id:
                    continue

                if not user.email:
                    continue

                email_key = user.email.strip().lower()

                if not email_key or email_key in sent_emails:
                    continue

                email_sent = send_alert_email(
                    recipient_email=user.email,
                    title=f"{alert.severity} Alert: {alert.title}",
                    message=(
                        "An IoT alert has been generated.\n\n"
                        f"Alert: {alert.title}\n"
                        f"Device ID: {alert.device_id}\n"
                        f"Severity: {alert.severity}\n"
                        f"Status: {alert.status}\n"
                        f"Triggered value: {alert.triggering_value}\n"
                        f"Threshold: {alert.threshold_value}\n\n"
                        f"Details: {alert.message}\n"
                    ),
                )

                if email_sent:
                    sent_emails.add(email_key)

    except Exception:
        # Email failures must not undo already-saved alerts.
        logger.exception(
            "Email processing failed; saved alerts remain intact."
        )

    return created_alerts
