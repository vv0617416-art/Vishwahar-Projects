def get_token(client):
    response = client.post(
        "/auth/login",
        json={
            "email": "vishwa@gmail.com",
            "password": "123456",
        },
    )

    return response.json()["access_token"]


def test_get_expenses(client):
    token = get_token(client)

    response = client.get(
        "/expenses",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "total" in data


def test_get_single_expense(client):
    token = get_token(client)

    response = client.get(
        "/expenses/1",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code in [200, 403, 404]