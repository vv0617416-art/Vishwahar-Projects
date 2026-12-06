
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"execution_test_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Execution Test User",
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
            "name": f"Execution Workflow {uuid4().hex[:6]}",
            "description": "Created for execution tests",
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def create_log_action(headers, workflow_id):
    response = client.post(
        f"/workflows/{workflow_id}/actions",
        json={
            "action_type": "log",
            "configuration": {
                "message": "Execution test action"
            },
            "position": 1,
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def execute_workflow(headers, workflow_id, input_data=None):
    response = client.post(
        f"/workflows/{workflow_id}/execute",
        json={"input_data": input_data or {}},
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def test_execute_workflow_requires_authentication():
    response = client.post(
        "/workflows/1/execute",
        json={"input_data": {}},
    )

    assert response.status_code in (401, 403)


def test_execute_workflow_successfully():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    create_log_action(headers, workflow["id"])

    execution = execute_workflow(
        headers,
        workflow["id"],
        {"amount": 1500},
    )

    assert execution["workflow_id"] == workflow["id"]
    assert execution["status"] == "SUCCESS"
    assert execution["input_data"]["amount"] == 1500


def test_list_executions():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    create_log_action(headers, workflow["id"])

    execution = execute_workflow(headers, workflow["id"])

    response = client.get(
        f"/workflows/{workflow['id']}/executions",
        headers=headers,
    )

    assert response.status_code == 200, response.text

    executions = response.json()
    assert isinstance(executions, list)
    assert any(item["id"] == execution["id"] for item in executions)


def test_get_execution_by_id():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    create_log_action(headers, workflow["id"])

    execution = execute_workflow(headers, workflow["id"])

    response = client.get(
        f"/workflows/{workflow['id']}/executions/{execution['id']}",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["id"] == execution["id"]


def test_get_execution_logs():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    create_log_action(headers, workflow["id"])

    execution = execute_workflow(headers, workflow["id"])

    response = client.get(
        f"/workflows/{workflow['id']}/executions/{execution['id']}/logs",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert isinstance(response.json(), list)


def test_nonexistent_execution_returns_404():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.get(
        f"/workflows/{workflow['id']}/executions/999999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_disabled_workflow_cannot_execute():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    disable_response = client.patch(
        f"/workflows/{workflow['id']}/status?enabled=false",
        headers=headers,
    )

    assert disable_response.status_code == 200, disable_response.text

    response = client.post(
        f"/workflows/{workflow['id']}/execute",
        json={"input_data": {}},
        headers=headers,
    )

    assert response.status_code == 400


def test_user_cannot_execute_another_users_workflow():
    owner_headers = create_test_user_and_token()
    other_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)

    response = client.post(
        f"/workflows/{workflow['id']}/execute",
        json={"input_data": {}},
        headers=other_headers,
    )

    assert response.status_code == 404
