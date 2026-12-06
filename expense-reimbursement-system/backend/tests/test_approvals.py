def get_token(client, email, password):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )

    return response.json()["access_token"]


def test_employee_cannot_approve(client):
    token = get_token(
        client,
        "vishwa@gmail.com",
        "123456",
    )

    response = client.post(
        "/approvals/1/approve",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403


def test_manager_can_approve_only_submitted_expense(client):
    token = get_token(
        client,
        "manager@gmail.com",
        "123456",
    )

    response = client.post(
        "/approvals/1/approve",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code in [200, 400]