
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"pytest_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Pytest User",
            "email": email,
            "password": password,
        },
    )

    assert register_response.status_code in (200, 201), (
        register_response.status_code,
        register_response.text,
    )

    login_response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )

    assert login_response.status_code == 200, login_response.text

    token = login_response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def test_dashboard_stats_requires_authentication():
    response = client.get("/dashboard/stats")

    assert response.status_code in (401, 403)


def test_recent_executions_requires_authentication():
    response = client.get("/dashboard/recent-executions")

    assert response.status_code in (401, 403)


def test_dashboard_stats_with_valid_token():
    headers = create_test_user_and_token()

    response = client.get(
        "/dashboard/stats",
        headers=headers,
    )

    assert response.status_code == 200, response.text

    result = response.json()

    assert "total_workflows" in result
    assert "enabled_workflows" in result
    assert "disabled_workflows" in result
    assert "total_executions" in result
    assert "successful_executions" in result
    assert "failed_executions" in result
    assert "success_rate_percentage" in result


def test_recent_executions_with_valid_token():
    headers = create_test_user_and_token()

    response = client.get(
        "/dashboard/recent-executions?limit=10",
        headers=headers,
    )

    assert response.status_code == 200, response.text

    result = response.json()

    assert isinstance(result, list)
    assert len(result) <= 10

    if result:
        execution = result[0]

        assert "id" in execution
        assert "workflow_id" in execution
        assert "workflow_name" in execution
        assert "status" in execution
        assert "created_at" in execution
