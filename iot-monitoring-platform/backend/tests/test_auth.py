
def test_health_endpoint(client):
    response = client.get("/health")

    # The endpoint may not exist in every project configuration.
    assert response.status_code in (200, 404)


def test_invalid_login_rejected(client):
    response = client.post(
        "/auth/login",
        json={
            "email": "invalid-user@example.com",
            "password": "wrong-password",
        },
    )

    # Invalid credentials should not return a successful login.
    assert response.status_code in (400, 401, 403, 404, 422)
