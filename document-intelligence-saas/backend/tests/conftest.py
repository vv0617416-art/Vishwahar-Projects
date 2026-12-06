
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.db.base
from app.core.security import create_access_token
from app.db.database import Base, get_db
from app.main import app
from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember


@pytest.fixture
def db_session():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    Base.metadata.create_all(bind=engine)

    testing_session = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )

    db = testing_session()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def seeded(client, db_session):
    user = User(
        full_name="Test User",
        email="test@example.com",
        hashed_password="test-password-hash",
        role="member",
        is_active=True,
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    workspace = Workspace(
        name="Test Workspace",
        description="Workspace for automated tests",
        owner_id=user.id,
    )

    db_session.add(workspace)
    db_session.commit()
    db_session.refresh(workspace)

    membership = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=user.id,
        role="owner",
    )

    db_session.add(membership)
    db_session.commit()

    token = create_access_token(user.id)

    client.headers.update({
        "Authorization": f"Bearer {token}"
    })

    return {
        "user": user,
        "workspace": workspace,
        "token": token,
    }
