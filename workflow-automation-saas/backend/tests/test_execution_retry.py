
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_user():
    email = f"retry_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Retry Test User",
            "email": email,
            "password": password,
        },
    )
    assert register_response.status_code in (200, 201), register_response.text

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": password},
    )
    assert login_response.status_code == 200, login_response.text

    token = login_response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_workflow(headers):
    response = client.post(
        "/workflows",
        json={
            "name": f"Retry Workflow {uuid4().hex[:6]}",
            "description": "Workflow for retry testing",
        },
        headers=headers,
    )
    assert response.status_code == 201, response.text
    return response.json()


def create_failing_condition(headers, workflow_id):
    response = client.post(
        f"/workflows/{workflow_id}/conditions",
        json={
            "field": "amount",
            "operator": "greater_than",
            "value": 1000,
        },
        headers=headers,
    )
    assert response.status_code == 201, response.text
    return response.json()


def create_failed_execution(headers, workflow_id):
    response = client.post(
        f"/workflows/{workflow_id}/execute",
        json={"input_data": {"amount": 100}},
        headers=headers,
    )
    assert response.status_code == 201, response.text
    execution = response.json()
    assert execution["status"] == "FAILED", execution
    return execution


def test_retry_failed_execution():
    headers = create_user()
    workflow = create_workflow(headers)
    workflow_id = workflow["id"]

    create_failing_condition(headers, workflow_id)
    original = create_failed_execution(headers, workflow_id)

    response = client.post(
        f"/workflows/{workflow_id}/executions/{original['id']}/retry",
        headers=headers,
    )

    assert response.status_code == 200, response.text

    data = response.json()
    assert data["original_execution_id"] == original["id"]
    assert data["retry_execution"]["retry_of_id"] == original["id"]
    assert data["retry_execution"]["status"] == "FAILED"


def test_retry_nonexistent_execution_returns_404():
    headers = create_user()
    workflow = create_workflow(headers)

    response = client.post(
        f"/workflows/{workflow['id']}/executions/999999999/retry",
        headers=headers,
    )

    assert response.status_code == 404, response.text


def test_retry_requires_authentication():
    response = client.post(
        "/workflows/1/executions/1/retry",
    )

    assert response.status_code in (401, 403)


def test_successful_execution_cannot_be_retried():
    headers = create_user()
    workflow = create_workflow(headers)

    response = client.post(
        f"/workflows/{workflow['id']}/execute",
        json={"input_data": {}},
        headers=headers,
    )
    assert response.status_code == 201, response.text

    execution = response.json()
    assert execution["status"] == "SUCCESS"

    retry_response = client.post(
        f"/workflows/{workflow['id']}/executions/{execution['id']}/retry",
        headers=headers,
    )

    assert retry_response.status_code == 400, retry_response.text

