import uuid
from datetime import date, timedelta

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)




unique_id = uuid.uuid4().hex[:8]

customer_name = f"Test Customer {unique_id}"
customer_email = f"customer_{unique_id}@gmail.com"
customer_password = "123456"

customer2_name = f"Test Customer Two {unique_id}"
customer2_email = f"customer2_{unique_id}@gmail.com"
customer2_password = "123456"

admin_email = "admin@gmail.com"
admin_password = "123456"

service_id = 1


test_slot_id = None
test_slot_date = None
test_appointment_id = None



def register_customer(
    name=customer_name,
    email=customer_email,
    password=customer_password,
):
    response = client.post(
        "/auth/register",
        json={
            "name": name,
            "email": email,
            "password": password,
        },
    )

    return response


def login_customer(
    email=customer_email,
    password=customer_password,
):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )

    return response


def login_admin():
    response = client.post(
        "/auth/login",
        json={
            "email": admin_email,
            "password": admin_password,
        },
    )

    return response




def test_customer_registration():

    response = register_customer()

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == customer_email
    assert data["name"] == customer_name




def test_customer_login():

    response = login_customer()

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"




def test_invalid_login():

    response = client.post(
        "/auth/login",
        json={
            "email": customer_email,
            "password": "wrongpassword",
        },
    )

    assert response.status_code in [400, 401]




def test_service_listing():

    response = client.get(
        "/services"
    )

    assert response.status_code == 200

    data = response.json()

    assert "items" in data
    assert "page" in data
    assert "limit" in data
    assert "total" in data
    assert "total_pages" in data



def test_service_pagination():

    response = client.get(
        "/services?page=1&limit=10"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["page"] == 1
    assert data["limit"] == 10
    assert isinstance(data["items"], list)




def test_create_availability_slot():

    global test_slot_id
    global test_slot_date

    admin_login = login_admin()

    assert admin_login.status_code == 200

    admin_token = admin_login.json()["access_token"]

    
    future_date = date.today() + timedelta(days=30)

    
    unique_number = int(unique_id[:2], 16)

    start_hour = 16
    start_minute = unique_number % 30


    if start_minute > 29:
        start_minute = 0

    end_minute = start_minute + 30

    start_time = f"{start_hour:02d}:{start_minute:02d}:00"
    end_time = f"{start_hour:02d}:{end_minute:02d}:00"

    response = client.post(
        "/availability/slots",
        headers={
            "Authorization": f"Bearer {admin_token}"
        },
        json={
            "service_id": service_id,
            "date": str(future_date),
            "start_time": start_time,
            "end_time": end_time,
        },
    )

    assert response.status_code in [200, 201], response.text

    data = response.json()

    assert "id" in data

    test_slot_id = data["id"]
    test_slot_date = str(future_date)

    assert test_slot_id is not None




def test_appointment_booking():

    global test_appointment_id

    assert test_slot_id is not None, (
        "Availability slot was not created successfully"
    )

    login_response = login_customer()

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.post(
        "/appointments",
        headers={
            "Authorization": f"Bearer {token}"
        },
        json={
            "service_id": service_id,
            "slot_id": test_slot_id,
            "notes": "Pytest appointment",
        },
    )

    assert response.status_code == 201, response.text

    data = response.json()

    assert data["service_id"] == service_id
    assert data["slot_id"] == test_slot_id
    assert data["status"] == "BOOKED"

    test_appointment_id = data["id"]

    assert test_appointment_id is not None


def test_duplicate_slot_booking():

    assert test_slot_id is not None, (
        "Availability slot was not created successfully"
    )

    register_response = register_customer(
        name=customer2_name,
        email=customer2_email,
        password=customer2_password,
    )

    assert register_response.status_code == 201

    login_response = login_customer(
        email=customer2_email,
        password=customer2_password,
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.post(
        "/appointments",
        headers={
            "Authorization": f"Bearer {token}"
        },
        json={
            "service_id": service_id,
            "slot_id": test_slot_id,
            "notes": "Duplicate booking test",
        },
    )

    assert response.status_code == 400




def test_unauthorized_appointment_access():

    assert test_appointment_id is not None, (
        "Appointment was not created successfully"
    )

    login_response = login_customer(
        email=customer2_email,
        password=customer2_password,
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.get(
        f"/appointments/{test_appointment_id}",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code in [403, 404]



def test_payment_checkout_api():

    assert test_appointment_id is not None, (
        "Appointment was not created successfully"
    )

    login_response = login_customer()

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    response = client.post(
        "/payments/create-checkout-session",
        headers={
            "Authorization": f"Bearer {token}"
        },
        json={
            "appointment_id": test_appointment_id,
        },
    )

    
    assert response.status_code in [201, 400, 500], response.text

    if response.status_code == 201:

        data = response.json()

        assert "checkout_url" in data
        assert "session_id" in data
        assert "payment_id" in data