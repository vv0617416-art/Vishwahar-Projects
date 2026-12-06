
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def create_test_user_and_token():
    email = f"workflow_test_{uuid4().hex[:10]}@example.com"
    password = "TestPassword123!"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Workflow Test User",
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
    workflow_data = {
        "name": f"Pytest Workflow {uuid4().hex[:6]}",
        "description": "Workflow created by automated testing",
    }

    response = client.post(
        "/workflows",
        json=workflow_data,
        headers=headers,
    )

    assert response.status_code == 201, response.text
    return response.json()


def test_list_workflows_requires_authentication():
    response = client.get("/workflows")
    assert response.status_code in (401, 403)


def test_create_workflow_requires_authentication():
    response = client.post(
        "/workflows",
        json={
            "name": "Unauthenticated Workflow",
            "description": "Should not be created",
        },
    )

    assert response.status_code in (401, 403)


def test_create_and_list_workflow():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    assert workflow["name"].startswith("Pytest Workflow")
    assert "id" in workflow

    response = client.get("/workflows", headers=headers)

    assert response.status_code == 200, response.text

    result = response.json()

    assert isinstance(result, dict)
    assert isinstance(result["items"], list)
    assert "total" in result
    assert "page" in result
    assert "limit" in result

    workflow_ids = [item["id"] for item in result["items"]]
    assert workflow["id"] in workflow_ids


def test_get_workflow_by_id():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.get(
        f"/workflows/{workflow['id']}",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["id"] == workflow["id"]
    assert response.json()["name"] == workflow["name"]


def test_get_nonexistent_workflow():
    headers = create_test_user_and_token()

    response = client.get(
        "/workflows/999999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_update_workflow():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    updated_name = f"Updated Workflow {uuid4().hex[:6]}"

    response = client.put(
        f"/workflows/{workflow['id']}",
        json={
            "name": updated_name,
            "description": "Updated by pytest",
        },
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["name"] == updated_name
    assert response.json()["description"] == "Updated by pytest"


def test_update_nonexistent_workflow():
    headers = create_test_user_and_token()

    response = client.put(
        "/workflows/999999999",
        json={"name": "Updated Workflow"},
        headers=headers,
    )

    assert response.status_code == 404


def test_disable_workflow():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.patch(
        f"/workflows/{workflow['id']}/status?enabled=false",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["is_enabled"] is False


def test_enable_workflow():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    # First disable the workflow
    disable_response = client.patch(
        f"/workflows/{workflow['id']}/status?enabled=false",
        headers=headers,
    )
    assert disable_response.status_code == 200, disable_response.text

    # Then enable it
    response = client.patch(
        f"/workflows/{workflow['id']}/status?enabled=true",
        headers=headers,
    )

    assert response.status_code == 200, response.text
    assert response.json()["is_enabled"] is True


def test_delete_workflow():
    headers = create_test_user_and_token()
    workflow = create_test_workflow(headers)

    response = client.delete(
        f"/workflows/{workflow['id']}",
        headers=headers,
    )

    assert response.status_code == 204

    # Confirm the workflow is no longer accessible
    get_response = client.get(
        f"/workflows/{workflow['id']}",
        headers=headers,
    )

    assert get_response.status_code == 404


def test_user_cannot_access_another_users_workflow():
    owner_headers = create_test_user_and_token()
    other_user_headers = create_test_user_and_token()

    workflow = create_test_workflow(owner_headers)

    response = client.get(
        f"/workflows/{workflow['id']}",
        headers=other_user_headers,
    )

    assert response.status_code == 404
