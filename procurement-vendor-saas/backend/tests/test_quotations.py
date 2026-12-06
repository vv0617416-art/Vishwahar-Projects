from datetime import datetime, timedelta, timezone

from app.core.security import hash_password
from app.models.user import User
from app.models.vendor import Vendor
from app.models.rfq import RFQ
from app.models.rfq_item import RFQItem


def create_vendor(db_session, verified=True):
    user = User(
        full_name="Quotation Test Vendor",
        email="quotationvendor@example.com",
        hashed_password=hash_password("TestPass123!"),
        role="vendor",
        is_active=True,
    )
    db_session.add(user)
    db_session.flush()

    vendor = Vendor(
        user_id=user.id,
        company_name="Quotation Test Supplies",
        contact_name="Quotation Test Vendor",
        phone="9876543210",
        tax_id="GSTQUOTE001",
        verification_status="verified" if verified else "pending",
    )
    db_session.add(vendor)
    db_session.commit()
    db_session.refresh(user)

    return user, vendor


def create_published_rfq(db_session, manager_id):
    rfq = RFQ(
        rfq_number="RFQ-QUOTETEST001",
        title="Quotation Test RFQ",
        description="RFQ for quotation API tests",
        created_by=manager_id,
        status="PUBLISHED",
        submission_deadline=(
            datetime.now(timezone.utc) + timedelta(days=5)
        ),
        required_delivery_date=(
            datetime.now(timezone.utc) + timedelta(days=10)
        ),
        terms_and_conditions="Warranty required",
        items=[
            RFQItem(
                item_name="Business Laptop",
                description="Laptop for office use",
                quantity=10,
                unit="piece",
            )
        ],
    )
    db_session.add(rfq)
    db_session.commit()
    db_session.refresh(rfq)

    return rfq


def create_manager(db_session):
    manager = User(
        full_name="Quotation Test Manager",
        email="quotationmanager@example.com",
        hashed_password=hash_password("ManagerPass123!"),
        role="procurement_manager",
        is_active=True,
    )
    db_session.add(manager)
    db_session.commit()
    db_session.refresh(manager)
    return manager


def get_token(client, email, password="TestPass123!"):
    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": password,
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


def quotation_payload(rfq_item_id):
    return {
        "delivery_days": 7,
        "valid_until": (
            datetime.now(timezone.utc) + timedelta(days=15)
        ).isoformat(),
        "document_url": None,
        "comments": "Warranty included",
        "items": [
            {
                "rfq_item_id": rfq_item_id,
                "unit_price": 55000,
                "tax_rate": 18,
            }
        ],
    }


def test_vendor_cannot_submit_quotation_without_verification(
    client,
    db_session,
):
    manager = create_manager(db_session)
    rfq = create_published_rfq(db_session, manager.id)
    user, _ = create_vendor(db_session, verified=False)

    token = get_token(client, user.email)

    response = client.post(
        f"/rfqs/{rfq.id}/quotations",
        headers={"Authorization": f"Bearer {token}"},
        json=quotation_payload(rfq.items[0].id),
    )

    assert response.status_code == 403, response.text
    assert response.json()["detail"] == (
        "Vendor verification is required"
    )


def test_submit_quotation_for_nonexistent_rfq_returns_404(
    client,
    db_session,
):
    user, _ = create_vendor(db_session, verified=True)
    token = get_token(client, user.email)

    response = client.post(
        "/rfqs/99999/quotations",
        headers={"Authorization": f"Bearer {token}"},
        json=quotation_payload(1),
    )

    assert response.status_code == 404, response.text
    assert response.json()["detail"] == "RFQ not found"


def test_quotation_submission_requires_authentication(client):
    response = client.post(
        "/rfqs/1/quotations",
        json=quotation_payload(1),
    )

    assert response.status_code in (401, 403), response.text


def test_verified_vendor_can_submit_quotation(
    client,
    db_session,
):
    manager = create_manager(db_session)
    rfq = create_published_rfq(db_session, manager.id)
    user, vendor = create_vendor(db_session, verified=True)

    token = get_token(client, user.email)

    response = client.post(
        f"/rfqs/{rfq.id}/quotations",
        headers={"Authorization": f"Bearer {token}"},
        json=quotation_payload(rfq.items[0].id),
    )

    assert response.status_code == 201, response.text

    data = response.json()
    assert data["rfq_id"] == rfq.id
    assert data["vendor_id"] == vendor.id
    assert data["status"] == "SUBMITTED"
    assert len(data["items"]) == 1
    assert data["items"][0]["rfq_item_id"] == rfq.items[0].id
    assert float(data["items"][0]["unit_price"]) == 55000.00


def test_vendor_cannot_submit_duplicate_quotation(
    client,
    db_session,
):
    manager = create_manager(db_session)
    rfq = create_published_rfq(db_session, manager.id)
    user, _ = create_vendor(db_session, verified=True)

    token = get_token(client, user.email)
    headers = {"Authorization": f"Bearer {token}"}
    payload = quotation_payload(rfq.items[0].id)

    first_response = client.post(
        f"/rfqs/{rfq.id}/quotations",
        headers=headers,
        json=payload,
    )
    assert first_response.status_code == 201, first_response.text

    second_response = client.post(
        f"/rfqs/{rfq.id}/quotations",
        headers=headers,
        json=payload,
    )

    assert second_response.status_code == 409, second_response.text
    assert second_response.json()["detail"] == (
        "You have already submitted a quotation for this RFQ"
    )