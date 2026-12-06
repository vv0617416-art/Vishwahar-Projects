from datetime import datetime, timedelta, timezone

from app.core.security import hash_password
from app.models.department import Department
from app.models.user import User


def create_manager(db_session):
    manager = User(
        full_name="Test Procurement Manager",
        email="rfqmanager@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="procurement_manager",
        is_active=True,
    )
    db_session.add(manager)
    db_session.commit()
    db_session.refresh(manager)
    return manager


def get_token(client, email, password):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def valid_rfq_payload():
    return {
        "title": "Test Laptop Procurement",
        "description": "Procurement testing RFQ",
        "department_id": None,
        "submission_deadline": (
            datetime.now(timezone.utc) + timedelta(days=5)
        ).isoformat(),
        "required_delivery_date": (
            datetime.now(timezone.utc) + timedelta(days=10)
        ).isoformat(),
        "terms_and_conditions": "Warranty required",
        "items": [
            {
                "item_name": "Business Laptop",
                "description": "Laptop for office use",
                "quantity": 10,
                "unit": "piece",
            }
        ],
    }


def test_create_rfq_without_token(client):
    response = client.post(
        "/rfqs",
        json=valid_rfq_payload(),
    )

    assert response.status_code in (401, 403), response.text


def test_vendor_cannot_create_rfq(client):
    register_response = client.post(
        "/auth/register",
        json={
            "full_name": "RFQ Test Vendor",
            "email": "rfqvendor@example.com",
            "password": "TestPass123!",
            "role": "vendor",
            "company_name": "RFQ Test Supplies",
            "contact_name": "RFQ Test Vendor",
            "phone": "9876543210",
            "tax_id": "GSTRFQ001",
        },
    )
    assert register_response.status_code in (200, 201), (
        register_response.text
    )

    token = get_token(
        client,
        "rfqvendor@example.com",
        "TestPass123!",
    )

    response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )

    assert response.status_code == 403, response.text


def test_manager_can_create_rfq(client, db_session):
    manager = create_manager(db_session)

    token = get_token(
        client,
        manager.email,
        "TestPass123!",
    )

    response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )

    assert response.status_code in (200, 201), response.text

    data = response.json()
    assert data["title"] == "Test Laptop Procurement"
    assert data["status"] == "DRAFT"
    assert len(data["items"]) == 1
    assert data["items"][0]["item_name"] == "Business Laptop"


def test_manager_cannot_create_rfq_with_past_deadline(
    client,
    db_session,
):
    manager = create_manager(db_session)

    token = get_token(
        client,
        manager.email,
        "TestPass123!",
    )

    payload = valid_rfq_payload()
    payload["submission_deadline"] = (
        datetime.now(timezone.utc) - timedelta(days=1)
    ).isoformat()

    response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=payload,
    )

    assert response.status_code == 422, response.text


def test_manager_can_list_rfqs(client, db_session):
    manager = create_manager(db_session)

    token = get_token(
        client,
        manager.email,
        "TestPass123!",
    )

    create_response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )
    assert create_response.status_code in (200, 201), (
        create_response.text
    )

    response = client.get(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1

def test_manager_can_publish_rfq(client, db_session):
    manager = create_manager(db_session)
    token = get_token(client, manager.email, "TestPass123!")

    create_response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )
    assert create_response.status_code in (200, 201), create_response.text

    rfq_id = create_response.json()["id"]

    response = client.patch(
        f"/rfqs/{rfq_id}/publish",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "PUBLISHED"


def test_manager_can_close_rfq(client, db_session):
    manager = create_manager(db_session)
    token = get_token(client, manager.email, "TestPass123!")

    create_response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )
    assert create_response.status_code in (200, 201), create_response.text

    rfq_id = create_response.json()["id"]

    publish_response = client.patch(
        f"/rfqs/{rfq_id}/publish",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert publish_response.status_code == 200, publish_response.text

    response = client.patch(
        f"/rfqs/{rfq_id}/close",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "CLOSED"


def test_manager_can_cancel_rfq(client, db_session):
    manager = create_manager(db_session)
    token = get_token(client, manager.email, "TestPass123!")

    create_response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )
    assert create_response.status_code in (200, 201), create_response.text

    rfq_id = create_response.json()["id"]

    response = client.patch(
        f"/rfqs/{rfq_id}/cancel",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200, response.text
    assert response.json()["status"] == "CANCELLED"


def test_manager_can_update_draft_rfq(client, db_session):
    manager = create_manager(db_session)
    token = get_token(client, manager.email, "TestPass123!")

    create_response = client.post(
        "/rfqs",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )
    assert create_response.status_code in (200, 201), create_response.text

    rfq_id = create_response.json()["id"]

    updated_payload = valid_rfq_payload()
    updated_payload["title"] = "Updated Laptop Procurement"

    response = client.patch(
        f"/rfqs/{rfq_id}",
        headers={"Authorization": f"Bearer {token}"},
        json=updated_payload,
    )

    assert response.status_code == 200, response.text
    assert response.json()["title"] == "Updated Laptop Procurement"
    assert response.json()["status"] == "DRAFT"


def test_manager_cannot_update_nonexistent_rfq(client, db_session):
    manager = create_manager(db_session)
    token = get_token(client, manager.email, "TestPass123!")

    response = client.patch(
        "/rfqs/99999",
        headers={"Authorization": f"Bearer {token}"},
        json=valid_rfq_payload(),
    )

    assert response.status_code == 404, response.text