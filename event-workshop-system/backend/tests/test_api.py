from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


TEST_EMAIL = f"pytest_user_{uuid4().hex}@example.com"
TEST_PASSWORD = "password123"


def test_register_user():
    response = client.post(
        "/auth/register",
        json={
            "name": "Pytest User",
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "role": "participant",
        },
    )

    print(
        "REGISTER RESPONSE:",
        response.status_code,
        response.json(),
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Pytest User"
    assert data["email"] == TEST_EMAIL
    assert data["role"] == "participant"


def test_duplicate_email():
    response = client.post(
        "/auth/register",
        json={
            "name": "Pytest User",
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "role": "participant",
        },
    )

    assert response.status_code == 400

    assert (
        response.json()["detail"]
        == "Email already registered"
    )


def test_login():
    response = client.post(
        "/auth/login",
        json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == TEST_EMAIL


def test_invalid_login():
    response = client.post(
        "/auth/login",
        json={
            "email": TEST_EMAIL,
            "password": "wrongpassword",
        },
    )

    assert response.status_code == 401

    assert (
        response.json()["detail"]
        == "Invalid email or password"
    )


def test_get_current_user():
    login_response = client.post(
        "/auth/login",
        json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
        },
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert (
        response.json()["email"]
        == TEST_EMAIL
    )


def test_workshop_not_found():
    response = client.get(
        "/workshops/99999"
    )

    assert response.status_code == 404

    assert (
        response.json()["detail"]
        == "Workshop not found"
    )


def test_dashboard_requires_admin():
    login_response = client.post(
        "/auth/login",
        json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
        },
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.get(
        "/dashboard/stats",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert (
        response.json()["detail"]
        == "Admin access required"
    )


def test_workshops_list():
    response = client.get(
        "/workshops"
    )

    assert response.status_code == 200

    assert isinstance(
        response.json(),
        list,
    )