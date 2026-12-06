
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"trigger_test_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Trigger Test User",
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


def create_test_workflow(headers):
    response = client.post(
        "/workflows",
        json={
            "name": f"Trigger Workflow {uuid4().hex[:6]}",
            "description": "Created for trigger tests",
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def test_list_triggers_requires_authentication():
    response = client.get("/workflows/1/triggers")

    assert response.status_code in (401, 403)


def test_create_and_list_scheduled_trigger():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    workflow_id = workflow["id"]

    trigger_data = {
        "trigger_type": "scheduled",
        "configuration": {
            "interval_seconds": 3600,
            "input_data": {"amount": 1500},
        },
    }

    create_response = client.post(
        f"/workflows/{workflow_id}/triggers",
        json=trigger_data,
        headers=headers,
    )

    assert create_response.status_code == 201, create_response.text

    created_trigger = create_response.json()

    assert created_trigger["workflow_id"] == workflow_id
    assert created_trigger["trigger_type"] == "scheduled"
    assert created_trigger["configuration"]["interval_seconds"] == 3600

    list_response = client.get(
        f"/workflows/{workflow_id}/triggers",
        headers=headers,
    )

    assert list_response.status_code == 200, list_response.text

    triggers = list_response.json()
    assert isinstance(triggers, list)
    assert any(
        trigger["id"] == created_trigger["id"]
        for trigger in triggers
    )


def test_create_webhook_trigger():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.post(
        f"/workflows/{workflow['id']}/triggers",
        json={
            "trigger_type": "webhook",
            "configuration": {},
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    assert response.json()["trigger_type"] == "webhook"


def test_scheduled_trigger_rejects_invalid_interval():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.post(
        f"/workflows/{workflow['id']}/triggers",
        json={
            "trigger_type": "scheduled",
            "configuration": {
                "interval_seconds": 0,
            },
        },
        headers=headers,
    )

    assert response.status_code == 422


def test_trigger_for_nonexistent_workflow():
    headers = create_test_user_and_token()

    response = client.get(
        "/workflows/999999999/triggers",
        headers=headers,
    )

    assert response.status_code == 404


def test_user_cannot_access_another_users_triggers():
    owner_headers = create_test_user_and_token()
    other_user_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)

    response = client.get(
        f"/workflows/{workflow['id']}/triggers",
        headers=other_user_headers,
    )

    assert response.status_code == 404
