
def test_devices_requires_authentication(client):
    response = client.get("/devices/")

    assert response.status_code in (401, 403)


def test_device_details_requires_authentication(client):
    response = client.get("/devices/1")

    assert response.status_code in (401, 403)
