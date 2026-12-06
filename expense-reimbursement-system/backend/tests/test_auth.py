def test_register(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Test User",
            "email": "pytest_user@example.com",
            "password": "123456",
            "role": "employee",
        },
    )

    assert response.status_code in [201, 400]


def test_login(client):
    response = client.post(
        "/auth/login",
        json={
            "email": "vishwa@gmail.com",
            "password": "123456",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"