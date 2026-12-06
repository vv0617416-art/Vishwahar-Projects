
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.core.database import Base, get_db

# Import models so SQLAlchemy registers their tables.
from app.models.organization import Organization
from app.models.user import User
from app.models.site import Site
from app.models.device import Device
from app.models.sensor_reading import SensorReading
from app.models.alert_rule import AlertRule
from app.models.alert import Alert
from app.models.alert_history import AlertHistory
from app.models.maintenance_task import MaintenanceTask
from app.models.maintenance_log import MaintenanceLog
from app.models.notification import Notification


TEST_DATABASE_URL = "sqlite://"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
