from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

def test_booking_api_exists():

    response = client.post(
        "/bookings/create"
    )

    assert response.status_code != 404