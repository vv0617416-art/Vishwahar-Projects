from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.alert import Alert
from app.models.device import Device
from app.models.maintenance_task import MaintenanceTask
from app.models.sensor_reading import SensorReading


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    total_devices = (
        db.query(Device)
        .filter(Device.is_active.is_(True))
        .count()
    )

    online_devices = (
        db.query(Device)
        .filter(
            Device.is_active.is_(True),
            Device.status == "ONLINE",
        )
        .count()
    )

    offline_devices = (
        db.query(Device)
        .filter(
            Device.is_active.is_(True),
            Device.status == "OFFLINE",
        )
        .count()
    )

    open_alerts = (
        db.query(Alert)
        .filter(Alert.status == "OPEN")
        .count()
    )

    critical_alerts = (
        db.query(Alert)
        .filter(
            Alert.status == "OPEN",
            Alert.severity == "CRITICAL",
        )
        .count()
    )

    pending_maintenance_tasks = (
        db.query(MaintenanceTask)
        .filter(
            MaintenanceTask.status.in_(
                ["PENDING", "IN_PROGRESS"]
            )
        )
        .count()
    )

    total_readings = db.query(SensorReading).count()

    return {
        "total_devices": total_devices,
        "online_devices": online_devices,
        "offline_devices": offline_devices,
        "open_alerts": open_alerts,
        "critical_alerts": critical_alerts,
        "pending_maintenance_tasks": pending_maintenance_tasks,
        "total_sensor_readings": total_readings,
    }