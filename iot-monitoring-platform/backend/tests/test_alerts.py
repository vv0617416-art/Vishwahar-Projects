
def test_alerts_requires_authentication(client):
    response = client.get("/alerts/")

    assert response.status_code in (401, 403)


def test_alert_details_requires_authentication(client):
    response = client.get("/alerts/1")

    assert response.status_code in (401, 403)
