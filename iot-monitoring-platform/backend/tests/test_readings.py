
def test_readings_requires_authentication(client):
    response = client.get("/readings/")

    assert response.status_code in (401, 403)


def test_device_readings_requires_authentication(client):
    response = client.get("/readings/device/1")

    assert response.status_code in (401, 403)
