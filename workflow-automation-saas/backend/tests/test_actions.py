
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"action_test_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Action Test User",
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
            "name": f"Action Workflow {uuid4().hex[:6]}",
            "description": "Created for action testing",
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def create_test_action(headers, workflow_id):
    response = client.post(
        f"/workflows/{workflow_id}/actions",
        json={
            "action_type": "log",
            "configuration": {
                "message": "Automated test action"
            },
            "position": 1,
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def test_list_actions_requires_authentication():
    response = client.get("/workflows/1/actions")
    assert response.status_code in (401, 403)


def test_create_and_list_actions():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    workflow_id = workflow["id"]

    action = create_test_action(headers, workflow_id)

    assert action["workflow_id"] == workflow_id
    assert action["action_type"] == "log"
    assert action["position"] == 1

    list_response = client.get(
        f"/workflows/{workflow_id}/actions",
        headers=headers,
    )

    assert list_response.status_code == 200, list_response.text

    actions = list_response.json()
    assert isinstance(actions, list)
    assert any(item["id"] == action["id"] for item in actions)


def test_create_action_requires_authentication():
    response = client.post(
        "/workflows/1/actions",
        json={
            "action_type": "log",
            "configuration": {"message": "Test"},
            "position": 1,
        },
    )

    assert response.status_code in (401, 403)


def test_get_action_by_id():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    action = create_test_action(headers, workflow["id"])

    response = client.get(
        f"/workflows/{workflow['id']}/actions/{action['id']}",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["id"] == action["id"]
    assert response.json()["action_type"] == "log"


def test_get_nonexistent_action():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.get(
        f"/workflows/{workflow['id']}/actions/999999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_update_action():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    action = create_test_action(headers, workflow["id"])

    response = client.put(
        f"/workflows/{workflow['id']}/actions/{action['id']}",
        json={
            "configuration": {
                "message": "Updated automated test action"
            },
            "position": 2,
        },
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["configuration"]["message"] == (
        "Updated automated test action"
    )
    assert response.json()["position"] == 2


def test_update_nonexistent_action():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.put(
        f"/workflows/{workflow['id']}/actions/999999999",
        json={"position": 2},
        headers=headers,
    )

    assert response.status_code == 404


def test_delete_action():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    action = create_test_action(headers, workflow["id"])

    response = client.delete(
        f"/workflows/{workflow['id']}/actions/{action['id']}",
        headers=headers,
    )

    assert response.status_code == 204

    get_response = client.get(
        f"/workflows/{workflow['id']}/actions/{action['id']}",
        headers=headers,
    )

    assert get_response.status_code == 404


def test_user_cannot_access_another_users_actions():
    owner_headers = create_test_user_and_token()
    other_user_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)
    action = create_test_action(owner_headers, workflow["id"])

    response = client.get(
        f"/workflows/{workflow['id']}/actions/{action['id']}",
        headers=other_user_headers,
    )

    # The workflow itself is not owned by this user.
    assert response.status_code == 404


def test_action_for_nonexistent_workflow():
    headers = create_test_user_and_token()

    response = client.get(
        "/workflows/999999999/actions",
        headers=headers,
    )

    assert response.status_code == 404
