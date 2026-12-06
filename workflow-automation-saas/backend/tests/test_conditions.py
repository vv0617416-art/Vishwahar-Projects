
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"condition_test_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Condition Test User",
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
            "name": f"Condition Workflow {uuid4().hex[:6]}",
            "description": "Created for condition testing",
        },
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def test_list_conditions_requires_authentication():
    response = client.get("/workflows/1/conditions")
    assert response.status_code in (401, 403)


def test_create_and_list_condition():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)
    workflow_id = workflow["id"]

    condition_data = {
        "field": "amount",
        "operator": "greater_than",
        "value": 1000,
    }

    create_response = client.post(
        f"/workflows/{workflow_id}/conditions",
        json=condition_data,
        headers=headers,
    )

    assert create_response.status_code == 201, create_response.text

    created_condition = create_response.json()

    assert created_condition["workflow_id"] == workflow_id
    assert created_condition["rule"]["field"] == "amount"
    assert created_condition["rule"]["operator"] == "greater_than"
    assert created_condition["rule"]["value"] == 1000

    list_response = client.get(
        f"/workflows/{workflow_id}/conditions",
        headers=headers,
    )

    assert list_response.status_code == 200, list_response.text

    conditions = list_response.json()
    assert isinstance(conditions, list)

    assert any(
        condition["id"] == created_condition["id"]
        for condition in conditions
    )


def test_create_condition_requires_authentication():
    response = client.post(
        "/workflows/1/conditions",
        json={
            "field": "amount",
            "operator": "greater_than",
            "value": 1000,
        },
    )

    assert response.status_code in (401, 403)


def test_condition_for_nonexistent_workflow():
    headers = create_test_user_and_token()

    response = client.get(
        "/workflows/999999999/conditions",
        headers=headers,
    )

    assert response.status_code == 404


def test_user_cannot_access_another_users_conditions():
    owner_headers = create_test_user_and_token()
    other_user_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)

    response = client.get(
        f"/workflows/{workflow['id']}/conditions",
        headers=other_user_headers,
    )

    assert response.status_code == 404


def test_create_condition_for_another_users_workflow():
    owner_headers = create_test_user_and_token()
    other_user_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)

    response = client.post(
        f"/workflows/{workflow['id']}/conditions",
        json={
            "field": "amount",
            "operator": "greater_than",
            "value": 1000,
        },
        headers=other_user_headers,
    )

    assert response.status_code == 404
