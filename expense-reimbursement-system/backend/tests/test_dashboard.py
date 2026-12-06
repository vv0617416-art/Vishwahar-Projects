def test_dashboard_stats(client):
    login_response = client.post(
        "/auth/login",
        json={
            "email": "vishwa@gmail.com",
            "password": "123456",
        },
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/dashboard/stats",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "total_expenses" in data
    assert "total_amount" in data
    assert "pending_expenses" in data
    assert "approved_expenses" in data
    assert "rejected_expenses" in data
    assert "paid_expenses" in data