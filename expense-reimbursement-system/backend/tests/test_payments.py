def test_create_payment_requires_authentication(client):
    response = client.post(
        "/payments/create-checkout-session",
        params={
            "expense_id": 1
        },
    )

    assert response.status_code in [401, 403]